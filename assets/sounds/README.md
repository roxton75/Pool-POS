# Sound Assets

This directory contains audio files for session events.

## Required Files (All Created)

| File | Purpose |
|------|---------|
| `session_start.mp3` | Played when a session starts |
| `session_auto_end.mp3` | Played when session auto-ends |
| `session_admin_end.mp3` | Played for manual admin end |
| `session_pause.mp3` | Played when paused |
| `session_resume.mp3` | Played when resumed |
| `session_duration_change.mp3` | Played when duration changes |
| `session_customer_update.mp3` | Played on customer update |
| `session_reset.mp3` | Played on session reset |

**Status: ✓ All files created** - Basic notification sounds are included using MixKit's free sound effects.

## Replacing with Custom Sounds

To use your own sound effects:

1. Download MP3 files from a free source (see below)
2. Replace the files in this directory
3. The app will automatically use the new sounds on next initialization

## Free Sound Sources (Manual Links)

For custom sounds, download from:

### Mixkit.co (Free, no account required)
- https://mixkit.co/free-sounds/notification/
- Search "notification", "click", "ding"

### FreeSound.org (CC0 licensed)
- https://freesound.org
- Search "interface sound", "click", filter by CC0

### Zapsplat (Free tier)
- https://www.zapsplat.com

## Format Requirements

- Format: MP3 (preferred) or WAV
- Sample Rate: 44100 Hz (CD Quality)
- Bit Rate: 128 kbps or higher
- Mono or Stereo

## API for Custom Sounds

You can also load custom sounds programmatically:

```typescript
import { soundService } from '@/services/sound.service';

// Load a custom sound from URL at runtime
await soundService.addSoundUri('session_start', 'https://example.com/my-sound.mp3');
```