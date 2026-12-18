# API Coverage

No external API integration: audio plays entirely through Phaser's built-in SoundManager over
locally-served OGG/MP3 files dropped under public/assets/audio/ per AUDIO-MANIFEST.md; the only
persistence surface is the visitor's own localStorage mute flag. No service, SDK, or runtime
network surface is added (the three approved download sites are human browsing references for the
user's asset drop, never called by code).
