import { INTERACTABLES, type InteractableDef } from '@/data/interactables';
import {
  DOORS,
  LIVING_LAYOUT,
  LIVING_ORIGIN,
  ROOM_ZONES,
  SPAWN_X,
  SPAWN_Y,
  WORLD_H,
  WORLD_W,
  YARD_LAYOUT,
} from '@/data/rooms';
import { getCurrentRoom, setCurrentRoom } from '@/game/state/currentRoom';
import { toggleLamp } from '@/game/state/lamps';
import { applyStoredMute } from '@/game/state/mute';
import { DIALOG_HIDDEN_Y, InteractionUI } from '@/objects/InteractionUI';
import { LightLayer } from '@/objects/Light';
import { MuteIcon } from '@/objects/MuteIcon';
import { Player, ensurePlayerTexture } from '@/objects/Player';
import { buildBedroom } from '@/scenes/BedroomScene';
import { buildOffice } from '@/scenes/OfficeScene';
import { buildRoom } from '@/scenes/buildRoom';
import {
  type AudioManager,
  type LoopHandle,
  SFX_VOL,
  audioEngine,
} from '@/systems/Audio';
import { CREAK_FILES, creakDelayMs } from '@/systems/creaks';
import { roomAt } from '@/systems/currentRoom';
import type { Rect } from '@/systems/currentRoom';
import {
  AUTO_DISMISS_MS,
  CHAR_MS,
  READ_HOLD_MS,
  SLIDE_IN_MS,
  SLIDE_OUT_MS,
  actionDuringTyping,
  revealCount,
  stateAfterTyping,
} from '@/systems/dialog';
import {
  GLIDE_EASE,
  GLIDE_MS,
  glideEnd,
  triggeredSide,
} from '@/systems/doorGlide';
import type { DoorDef, DoorSide } from '@/systems/doorGlide';
import { advanceStep } from '@/systems/footsteps';
import { hashSeed } from '@/systems/lightFlicker';
import {
  FULL_DIST,
  REACH,
  gapDistance,
  nearestInRange,
  proximityVolumeAt,
} from '@/systems/proximity';
import { surfaceAt } from '@/systems/surfaces';
import { incrementVisit, variantFor } from '@/systems/variants';
import Phaser from 'phaser';

// Stable across sessions: the house settles the same way every load (D-11).
const CREAK_SEED = hashSeed('house-creaks');

// D-22: attract-ring cadence — the burst LENGTH is the 2–3 s phone_ring file,
// the GAP is this timer period; gap >> file so bursts never machine-gun.
const PHONE_BURST_GAP_MS = 6000;

// Registry contract check in the surfaces.ts shape: a renamed row fails loudly
// at scene construction, never silently re-points the proximity audio.
function defById(id: string): InteractableDef {
  const found = INTERACTABLES.find((o) => o.id === id);
  if (!found) throw new Error(`interactables: '${id}' row missing`);
  return found;
}

// Both dialog fields present ⇒ the row can talk. TS cannot narrow an object
// through a property `&&` guard, so this predicate is the one proof the
// startInteraction call site needs; the else-branch rows are toggles.
type DialogDef = InteractableDef & { speakerTag: string; dialogPool: string[] };

function isDialogRow(obj: InteractableDef): obj is DialogDef {
  return obj.dialogPool !== undefined && obj.speakerTag !== undefined;
}

type InteractionMode =
  | 'idle'
  | 'prompt'
  | 'typing'
  | 'paused'
  | 'handoff'
  | 'overlay';

export class LivingRoomScene extends Phaser.Scene {
  private player!: Player;
  private solids!: Phaser.Physics.Arcade.StaticGroup;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: Record<'W' | 'A' | 'S' | 'D', Phaser.Input.Keyboard.Key>;
  private keyE!: Phaser.Input.Keyboard.Key;
  private keyEsc!: Phaser.Input.Keyboard.Key;
  private keyM!: Phaser.Input.Keyboard.Key;
  private audio!: AudioManager;
  private ui!: InteractionUI;
  private muteIcon: MuteIcon | null = null;
  private lighting!: LightLayer;
  private litElapsed = 0;
  private prevPx = 0;
  private prevPy = 0;
  private creakIndex = 0;
  private creakDueAt = 0;
  // Registry rows are the only proximity-audio geometry source (T-5-11): the
  // badge and the loops read the SAME rects through the SAME reach math.
  private tvDef = defById('tv');
  private tvLoop: LoopHandle | null = null;
  private phoneDef = defById('phone');
  private phoneBurstTimer: Phaser.Time.TimerEvent | null = null;
  private blipLoop: LoopHandle | null = null;
  private gliding = false;
  private mode: InteractionMode = 'idle';
  private activeObject: InteractableDef | null = null;
  private dialogText = '';
  private statusLine = '';
  private typedElapsed = 0;
  private cueTimer: Phaser.Time.TimerEvent | null = null;
  private overlayCloseListener: (() => void) | null = null;

  constructor() {
    super('LivingRoomScene');
  }

  create(): void {
    setCurrentRoom('living');

    this.solids = this.physics.add.staticGroup();
    this.drawYard();
    buildRoom(this, this.solids, LIVING_LAYOUT, LIVING_ORIGIN);
    buildOffice(this, this.solids);
    buildBedroom(this, this.solids);

    ensurePlayerTexture(this);
    this.player = new Player(this, SPAWN_X, SPAWN_Y);
    this.physics.add.collider(this.player, this.solids);
    this.physics.world.setBounds(0, 0, WORLD_W, WORLD_H);
    this.prevPx = this.player.x;
    this.prevPy = this.player.y;
    this.creakIndex = 0;
    this.creakDueAt = creakDelayMs(CREAK_SEED, 0);

    const cam = this.cameras.main;
    cam.setBounds(0, 0, WORLD_W, WORLD_H);
    cam.setZoom(4);
    cam.startFollow(this.player, true, 0.05, 0.05);

    const kb = this.input.keyboard as Phaser.Input.Keyboard.KeyboardPlugin;
    this.cursors = kb.createCursorKeys();
    this.wasd = kb.addKeys('W,A,S,D') as LivingRoomScene['wasd'];
    this.keyE = kb.addKey('E');
    this.keyEsc = kb.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
    this.keyM = kb.addKey('M');

    this.audio = audioEngine(this.sound, globalThis.localStorage);
    // SC#4/#5: a stored "1" means the house is silent from the first frame, so
    // the read-back and the fade-free application both precede any sound.
    applyStoredMute(globalThis.localStorage);
    this.audio.applyMutedNow();

    // Constructed last: the UI camera ignores every child that exists at
    // construction time, so anything added after it would double-render.
    this.lighting = new LightLayer(this);
    this.ui = new InteractionUI(this);
    // Built after InteractionUI so it can be adopted into the zoom-1 layer, and
    // after the boot read-back so a stored mute paints the X-slash on frame one.
    this.muteIcon = new MuteIcon(this, this.ui, () =>
      this.toggleMuteAndRepaint(),
    );

    // A shutdown mid-dialog, mid-overlay or mid-glide must not leave a stuck
    // mode, a running timer/tween or a disabled body behind. The window-level
    // close listener would fire into the dead scene later, so it goes too.
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.cueTimer?.remove(false);
      this.cueTimer = null;
      // The retained loops live on the engine, which outlives the scene — a
      // shutdown inside a radius or mid-typing must drop them like an exit.
      this.audio.stopLoop(this.tvLoop);
      this.tvLoop = null;
      this.audio.stopLoop(this.blipLoop);
      this.blipLoop = null;
      this.time.removeAllEvents();
      this.tweens.killTweensOf(this.ui.dialogBox);
      this.tweens.killTweensOf(this.player);
      if (this.overlayCloseListener) {
        window.removeEventListener(
          'darkfolio:overlay-close',
          this.overlayCloseListener,
        );
        this.overlayCloseListener = null;
      }
      // Nothing else closes the DOM panel; without this a shutdown mid-overlay
      // leaves it covering the frame.
      const panel = document.getElementById('game-overlay');
      if (panel?.classList.contains('open')) {
        panel.classList.remove('open');
        panel.setAttribute('aria-hidden', 'true');
        panel.blur();
      }
      this.ui.hideDialog();
      this.ui.hideBadge();
      this.lighting.destroy();
      this.activeObject = null;
      this.mode = 'idle';
      this.gliding = false;
      // The display list destroys the player before this handler runs, so the
      // body is only there while the scene is genuinely mid-flow.
      const body = this.player.body as Phaser.Physics.Arcade.Body | undefined;
      if (body) body.enable = true;
    });
  }

  update(_time: number, delta: number): void {
    this.litElapsed += delta;
    // The master fade runs in every mode, so "silence in ~0.2 s" holds while an
    // overlay owns the keyboard focus.
    this.audio.update(delta);
    this.lighting.update(
      this.litElapsed,
      { x: this.player.x, y: this.player.y },
      this.player.getFacing(),
    );

    // D-17: steps ride measured displacement, and this block sits above the
    // gliding early-return so a glide-carried player steps too.
    const moved = Math.hypot(
      this.player.x - this.prevPx,
      this.player.y - this.prevPy,
    );
    this.prevPx = this.player.x;
    this.prevPy = this.player.y;
    if (advanceStep(moved)) {
      this.audio.play(`footstep_${surfaceAt(this.player.x, this.player.y)}`);
    } else if (moved === 0) {
      // Idle frames clip the step tail: a file longer than the step interval
      // keeps walking for the player after they already stopped.
      this.audio.stopKey('footstep_hard');
      this.audio.stopKey('footstep_soft');
    }

    // D-11: the house settles on its own clock — due-check on the accumulated
    // litElapsed, at most one creak per frame, gaps replay identically.
    if (this.litElapsed >= this.creakDueAt) {
      // Max bus level: the distance filter makes them sit low by design, and
      // bus level alone kept them inaudible over the bed.
      this.audio.play(CREAK_FILES[this.creakIndex % CREAK_FILES.length], {
        volume: 1.0,
      });
      this.creakIndex++;
      this.creakDueAt =
        this.litElapsed + creakDelayMs(CREAK_SEED, this.creakIndex);
    }

    // D-21: TV static rides the badge's own reach math — audible before the
    // badge reads as the affordance, ramping 0 at the REACH edge to full one
    // tile inside. This block sits above the gliding return, so proximity
    // loops are mode-transparent: no ducking for dialogs or overlays (D-10).
    const audioBody: Rect = {
      x: this.player.x - 16,
      y: this.player.y - 16,
      w: 32,
      h: 32,
    };
    const tvDist = gapDistance(this.tvDef.rect, audioBody);
    if (tvDist <= REACH) {
      if (!this.tvLoop) {
        this.tvLoop = this.audio.startLoop('tv_static', SFX_VOL);
      }
      this.tvLoop?.setVolume(proximityVolumeAt(tvDist, FULL_DIST) * SFX_VOL);
    } else if (this.tvLoop) {
      this.audio.stopLoop(this.tvLoop);
      this.tvLoop = null;
    }
    // D-22: the phone attract-rings while the player loiters in radius —
    // immediate first burst on entry, then the timer keeps the ~6 s gap.
    // Created once per entry, destroyed on exit (cueTimer discipline); the
    // SHUTDOWN sweep's removeAllEvents already reaps it otherwise.
    const phoneDist = gapDistance(this.phoneDef.rect, audioBody);
    if (phoneDist <= REACH && !this.phoneBurstTimer) {
      const ring = (): void => this.audio.play('phone_ring');
      this.phoneBurstTimer = this.time.addEvent({
        delay: PHONE_BURST_GAP_MS,
        loop: true,
        callback: ring,
      });
      ring();
    } else if (phoneDist > REACH && this.phoneBurstTimer) {
      this.phoneBurstTimer.remove(false);
      this.phoneBurstTimer = null;
    }

    // JustDown edges kill OS key-repeat (D-29); read before the glide gate so
    // a press during a glide is consumed, not buffered.
    const eDown = Phaser.Input.Keyboard.JustDown(this.keyE);
    const escDown = Phaser.Input.Keyboard.JustDown(this.keyEsc);
    const mDown = Phaser.Input.Keyboard.JustDown(this.keyM);
    if (mDown) this.toggleMuteAndRepaint();

    if (this.gliding) return;

    if (this.mode === 'typing') {
      // D-23 revised at retest: type_blip ships as a multi-second typing
      // texture, so it rides one retained loop for the whole run — TV shape:
      // re-armed after a mute, never stacked per character.
      if (!this.blipLoop) {
        this.blipLoop = this.audio.startLoop('type_blip', SFX_VOL);
      }
      const text = this.dialogText;
      this.typedElapsed += delta;
      const action = actionDuringTyping(eDown, escDown);
      if (action === 'cancel') {
        // Slide out from wherever the box is (kill the in-flight slide-in so
        // the retreat owns y); the paused gate blocks the 200ms so no press
        // re-triggers mid-retreat.
        this.tweens.killTweensOf(this.ui.dialogBox);
        this.mode = 'paused';
        this.dismissPaused();
        return;
      }
      const done =
        action === 'skip' || this.typedElapsed >= text.length * CHAR_MS;
      this.ui.setReveal(
        done ? text.length : revealCount(this.typedElapsed, text.length),
      );
      if (done) this.finishTyping();
      return;
    }
    if (this.blipLoop) {
      this.audio.stopLoop(this.blipLoop);
      this.blipLoop = null;
    }

    // handoff/overlay/paused skip this whole block: no handleInput, no door
    // check, velocity stays zeroed (D-27/D-28).
    if (this.mode === 'idle' || this.mode === 'prompt') {
      const keys = {
        left: this.cursors.left.isDown || this.wasd.A.isDown,
        right: this.cursors.right.isDown || this.wasd.D.isDown,
        up: this.cursors.up.isDown || this.wasd.W.isDown,
        down: this.cursors.down.isDown || this.wasd.S.isDown,
      };
      this.player.handleInput(keys);

      const hit = triggeredSide(
        DOORS,
        { x: this.player.x, y: this.player.y },
        this.player.getFacing(),
        keys,
      );
      if (hit) {
        this.startGlide(hit.door, hit.side);
        return;
      }
      const room = roomAt(ROOM_ZONES, { x: this.player.x, y: this.player.y });
      if (room) setCurrentRoom(room);

      const body: Rect = {
        x: this.player.x - 16,
        y: this.player.y - 16,
        w: 32,
        h: 32,
      };
      const near = nearestInRange(INTERACTABLES, body, getCurrentRoom());
      if (near) {
        this.ui.showBadge(near);
        this.mode = 'prompt';
        // D-14: dialog objects (both fields present) type; toggles flip a switch.
        if (eDown) {
          if (isDialogRow(near)) this.startInteraction(near);
          else this.toggleLampPress(near);
        }
      } else {
        this.ui.hideBadge();
        this.mode = 'idle';
      }
    }
  }

  private drawYard(): void {
    const g = this.add.graphics();
    const [gx, gy, gw, gh, gc] = YARD_LAYOUT.ground;
    g.fillStyle(gc, 1);
    g.fillRect(gx - gw / 2, gy - gh / 2, gw, gh);
    for (const [x, y, w, h, color] of YARD_LAYOUT.patches) {
      g.fillStyle(color, 1);
      g.fillRect(x - w / 2, y - h / 2, w, h);
    }
    for (const [x, y, w, h, color] of YARD_LAYOUT.props) {
      this.add.rectangle(x, y, w, h, color);
    }
  }

  private startGlide(door: DoorDef, side: DoorSide): void {
    this.gliding = true;
    this.audio.play('door_creak'); // D-19: hinge creak on departure only, no arrival thud
    this.ui.hideBadge();
    this.player.setVelocity(0, 0);
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.enable = false;
    this.player.setFacing(side.dir);
    this.lighting.beginFade(side.dest, door.axis, side.dir);

    const end = glideEnd(door.axis, side.dir);
    this.tweens.add({
      targets: this.player,
      x: end.x,
      y: end.y,
      duration: GLIDE_MS,
      ease: GLIDE_EASE,
      onComplete: () => {
        body.reset(end.x, end.y);
        body.enable = true;
        setCurrentRoom(side.dest);
        this.gliding = false;
      },
    });
  }

  // D-14/D-15: a switch is a switch — flip the state, clack, fade the light.
  // No dialog, no visit count, no mode change, no movement lock; the badge
  // legitimately stays while in reach and the next frame re-shows it.
  // Re-toggle is immediate because nothing gates it.
  private toggleLampPress(obj: InteractableDef): void {
    toggleLamp(obj.id);
    this.audio.play('lamp_clack');
    this.lighting.toggleLamp(obj.id);
  }

  // The toggle branch above is the only guard: a row reaching here provably
  // carries both dialog fields, so the call sites stay total (PATTERNS ripple).
  private startInteraction(obj: DialogDef): void {
    // D-22: the ANSWER press rings immediately with the dialog; the attract
    // burst continues independently while the player stays in radius.
    if (obj.id === 'phone') this.audio.play('phone_ring');
    this.activeObject = obj;
    // Exactly one increment per E press, on the press itself (D-19); the same
    // N picks both the dialog variant and the overlay status line (D-18).
    const n = incrementVisit(obj.id);
    this.dialogText = variantFor(n, obj.dialogPool);
    this.statusLine = obj.statusPool ? variantFor(n, obj.statusPool) : '';
    this.mode = 'typing';
    // The box spends the first 250ms rising from below the frame; charging
    // reveal time against that window exposed characters before they were visible.
    this.typedElapsed = -SLIDE_IN_MS;
    this.player.setVelocity(0, 0);
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.enable = false;
    this.ui.hideBadge();
    this.ui.showDialog(obj.speakerTag, this.dialogText);
    this.tweens.add({
      targets: this.ui.dialogBox,
      y: 0,
      duration: SLIDE_IN_MS,
      ease: 'Cubic.easeOut',
    });
  }

  private finishTyping(): void {
    if (this.mode !== 'typing' || this.activeObject === null) return;
    const obj = this.activeObject;
    // The slide-in may still be running when the player skips — kill it so
    // the slide-out owns the container's y.
    this.tweens.killTweensOf(this.ui.dialogBox);
    this.mode = stateAfterTyping(obj.overlay !== undefined);

    if (this.mode === 'paused') {
      // Dialog-only beat (D-04): blink the end cue while the pause runs, then
      // slide out on its own — no keypress, no overlay (D-03).
      this.ui.dialogBox.setY(0); // killTweensOf above may have stopped the slide-in short
      this.ui.showEndCue();
      this.cueTimer = this.time.addEvent({
        delay: 500,
        loop: true,
        callback: () => this.ui.toggleEndCue(),
      });
      this.time.delayedCall(AUTO_DISMISS_MS, () => this.dismissPaused());
      return;
    }

    // Host beat (D-01): let the completed line settle before it slides away.
    this.ui.dialogBox.setY(0);
    this.time.delayedCall(READ_HOLD_MS, () => this.handoffToOverlay(obj));
  }

  private handoffToOverlay(obj: InteractableDef): void {
    if (this.mode !== 'handoff') return;
    // D-20: the boot lands on the handoff tween itself — dialog retreats, the
    // panel is told to rise — so an E-skip during typing can never clip it.
    // Only the CRT host boots; bookshelf/phone get no extra noise.
    if (obj.id === 'computer') this.audio.play('computer_boot');
    this.tweens.add({
      targets: this.ui.dialogBox,
      y: DIALOG_HIDDEN_Y,
      duration: SLIDE_OUT_MS,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        this.ui.hideDialog();
        window.dispatchEvent(
          new CustomEvent('darkfolio:overlay', {
            detail: {
              page: obj.overlay ?? '',
              statusLine: this.statusLine,
            },
          }),
        );
        // The panel slides up for SLIDE_IN_MS of CSS; the mode gate swallows
        // every press until it lands (D-29).
        this.time.delayedCall(SLIDE_IN_MS, () => {
          if (this.mode === 'handoff') this.mode = 'overlay';
        });
      },
    });
    this.overlayCloseListener = (): void => {
      this.mode = 'idle';
      this.activeObject = null;
      this.overlayCloseListener = null;
      const body = this.player.body as Phaser.Physics.Arcade.Body;
      body.enable = true;
    };
    window.addEventListener(
      'darkfolio:overlay-close',
      this.overlayCloseListener,
      { once: true },
    );
  }

  // D-25/D-26/D-27: the M key and the corner icon are the only two fingers on
  // this trigger, so click and key can never desync.
  private toggleMuteAndRepaint(): void {
    this.audio.toggleMute();
    this.muteIcon?.repaint();
  }

  private dismissPaused(): void {
    // Single exit path from 'paused' — kill the blink timer here so a second
    // interaction re-blinks from a clean slate.
    this.cueTimer?.remove(false);
    this.cueTimer = null;
    this.ui.hideEndCue();
    this.tweens.add({
      targets: this.ui.dialogBox,
      y: DIALOG_HIDDEN_Y,
      duration: SLIDE_OUT_MS,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        this.ui.hideDialog();
        this.activeObject = null;
        this.mode = 'idle';
        const body = this.player.body as Phaser.Physics.Arcade.Body;
        body.enable = true;
      },
    });
  }
}
