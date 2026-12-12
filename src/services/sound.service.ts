// import { Audio, AVPlaybackStatus } from "expo-av";

// export type SoundEvent =
//   | "session_start"
//   | "session_auto_end"
//   | "session_admin_end"
//   | "session_pause"
//   | "session_resume"
//   | "session_duration_change"
//   | "session_customer_update"
//   | "session_reset";

// interface SoundConfig {
//   enabled: boolean;
//   volume: number;
//   sounds: Record<SoundEvent, any>;
// }

// // Sound event descriptions for documentation
// const SOUND_DESCRIPTIONS: Record<SoundEvent, string> = {
//   session_start: "Played when a session starts",
//   session_auto_end: "Played when a timed session auto-ends",
//   session_admin_end: "Played when admin manually ends a session",
//   session_pause: "Played when a session is paused",
//   session_resume: "Played when a session is resumed",
//   session_duration_change: "Played when duration preset changes",
//   session_customer_update: "Played when customer info is updated",
//   session_reset: "Played when a session is reset",
// };

// // Static sound asset registry - explicit require statements for each sound
// // These must be static paths for Metro bundler
// const SOUND_ASSETS: Record<SoundEvent, any> = {
//   session_start: require("../../assets/sounds/session_start.mp3"),
//   session_auto_end: require("../../assets/sounds/session_auto_end.mp3"),
//   session_admin_end: require("../../assets/sounds/session_admin_end.mp3"),
//   session_pause: require("../../assets/sounds/session_pause.mp3"),
//   session_resume: require("../../assets/sounds/session_resume.mp3"),
//   session_duration_change: require("../../assets/sounds/session_duration_change.mp3"),
//   session_customer_update: require("../../assets/sounds/session_customer_update.mp3"),
//   session_reset: require("../../assets/sounds/session_reset.mp3"),
// };

// const DEFAULT_CONFIG: SoundConfig = {
//   enabled: true,
//   volume: 0.5,
//   sounds: { ...SOUND_ASSETS },
// };

// // Sound object type - matches expo-av Sound interface
// type SoundObject = {
//   replayAsync: () => Promise<AVPlaybackStatus>;
//   stopAsync: () => Promise<AVPlaybackStatus>;
//   unloadAsync: () => Promise<AVPlaybackStatus>;
//   setVolumeAsync: (v: number) => Promise<AVPlaybackStatus>;
// };

// class SoundService {
//   private config: SoundConfig = { ...DEFAULT_CONFIG };
//   private sounds: Map<SoundEvent, SoundObject> = new Map();
//   private loaded: Map<SoundEvent, boolean> = new Map();
//   private failedLoads: Set<SoundEvent> = new Set();
//   private initialized = false;
//   private moduleReady = false;

//   async initialize(): Promise<void> {
//     if (this.initialized) return;
//     this.initialized = true;

//     if (!this.config.enabled) return;

//     // Try to load the audio module - wrap in try-catch for graceful degradation
//     try {
//       await Audio.setAudioModeAsync({
//         allowsRecordingIOS: false,
//         staysActiveInBackground: true,
//         playsInSilentModeIOS: true,
//         shouldDuckAndroid: true,
//       });
//       this.moduleReady = true;
//     } catch (error) {
//       console.warn("[SoundService] Failed to set audio mode:", error);
//       this.moduleReady = false;
//       return;
//     }

//     // Preload all sounds
//     await this.preloadAllSounds();
//   }

//   private async preloadAllSounds(): Promise<void> {
//     for (const event of Object.keys(SOUND_DESCRIPTIONS) as SoundEvent[]) {
//       await this.loadSound(event);
//     }
//   }

//   private async loadSound(event: SoundEvent): Promise<void> {
//     if (!this.moduleReady) return;
//     if (this.failedLoads.has(event)) return;
//     if (!this.config.enabled) return;
//     if (this.loaded.get(event)) return;

//     const soundUri = this.config.sounds[event];
//     if (!soundUri) {
//       this.failedLoads.add(event);
//       this.loaded.set(event, false);
//       return;
//     }

//     try {
//       const { sound } = await Audio.Sound.createAsync(
//         soundUri,
//         { shouldPlay: false, volume: this.config.volume },
//         (status: AVPlaybackStatus) => {
//           if (status.isLoaded && "didJustFinish" in status && status.didJustFinish) {
//             this.unloadSound(event);
//           }
//         }
//       );
//       this.sounds.set(event, sound);
//       this.loaded.set(event, true);
//       this.failedLoads.delete(event);
//     } catch (error) {
//       console.warn(`[SoundService] Failed to load sound for ${event}:`, error);
//       this.failedLoads.add(event);
//       this.loaded.set(event, false);
//     }
//   }

//   async play(event: SoundEvent): Promise<void> {
//     if (!this.moduleReady) return;
//     if (this.failedLoads.has(event)) return;

//     const sound = this.sounds.get(event);
//     if (!sound) {
//       // Try to load on demand
//       await this.loadSound(event);
//       if (this.failedLoads.has(event)) return;
//     }

//     if (!sound) return;

//     try {
//       await sound.replayAsync();
//     } catch (error) {
//       console.warn(`[SoundService] Failed to play sound for ${event}:`, error);
//     }
//   }

//   async stop(event: SoundEvent): Promise<void> {
//     const sound = this.sounds.get(event);
//     if (sound) {
//       try {
//         await sound.stopAsync();
//       } catch (error) {
//         console.warn(`[SoundService] Failed to stop sound for ${event}:`, error);
//       }
//     }
//   }

//   setEnabled(enabled: boolean): void {
//     this.config.enabled = enabled;
//   }

//   setVolume(volume: number): void {
//     this.config.volume = Math.max(0, Math.min(1, volume));
//     for (const sound of this.sounds.values()) {
//       sound.setVolumeAsync(this.config.volume).catch(() => {});
//     }
//   }

//   /**
//    * Add a sound URI for a specific event
//    * Call this when you have actual audio files from network or other sources
//    */
//   addSoundUri(event: SoundEvent, uri: string): void {
//     this.config.sounds[event] = uri;
//     // Trigger async reload
//     this.loadSound(event).catch(() => {});
//   }

//   isEnabled(): boolean {
//     return this.config.enabled && this.moduleReady;
//   }

//   getVolume(): number {
//     return this.config.volume;
//   }

//   async unloadSound(event: SoundEvent): Promise<void> {
//     const sound = this.sounds.get(event);
//     if (sound) {
//       try {
//         await sound.unloadAsync();
//       } catch (error) {
//         console.warn(`[SoundService] Failed to unload sound for ${event}:`, error);
//       }
//       this.sounds.delete(event);
//       this.loaded.set(event, false);
//       this.failedLoads.delete(event);
//     }
//   }

//   async cleanup(): Promise<void> {
//     for (const [event] of this.sounds) {
//       await this.unloadSound(event);
//     }
//     this.sounds.clear();
//     this.loaded.clear();
//     this.failedLoads.clear();
//   }

//   /**
//    * Check if a sound is available for playback
//    */
//   isSoundAvailable(event: SoundEvent): boolean {
//     return this.loaded.get(event) === true;
//   }

//   /**
//    * Check if sound files exist in the asset registry
//    */
//   hasSoundFiles(): boolean {
//     return Object.values(SOUND_ASSETS).every(asset => asset !== null);
//   }
// }

// export const soundService = new SoundService();

import {
  createAudioPlayer,
  setAudioModeAsync,
  type AudioPlayer,
} from "expo-audio";

export type SoundEvent =
  | "session_start"
  | "session_auto_end"
  | "session_admin_end"
  | "session_pause"
  | "session_resume"
  | "session_duration_change"
  | "session_customer_update"
  | "session_reset";

interface SoundConfig {
  enabled: boolean;
  volume: number;
  sounds: Record<SoundEvent, number | string>;
}

const SOUND_ASSETS: Record<SoundEvent, number> = {
  session_start: require("../../assets/sounds/session_start.mp3"),
  session_auto_end: require("../../assets/sounds/session_auto_end.mp3"),
  session_admin_end: require("../../assets/sounds/session_admin_end.mp3"),
  session_pause: require("../../assets/sounds/session_pause.mp3"),
  session_resume: require("../../assets/sounds/session_resume.mp3"),
  session_duration_change: require("../../assets/sounds/session_duration_change.mp3"),
  session_customer_update: require("../../assets/sounds/session_customer_update.mp3"),
  session_reset: require("../../assets/sounds/session_reset.mp3"),
};

const DEFAULT_CONFIG: SoundConfig = {
  enabled: true,
  volume: 0.5,
  sounds: { ...SOUND_ASSETS },
};

class SoundService {
  private config: SoundConfig = { ...DEFAULT_CONFIG };
  private players = new Map<SoundEvent, AudioPlayer>();
  private initialized = false;
  private moduleReady = false;
  private initializing: Promise<void> | null = null;

  async initialize(): Promise<void> {
    if (this.initialized) return;
    if (this.initializing) return this.initializing;

    this.initializing = (async () => {
      try {
        await setAudioModeAsync({
          playsInSilentMode: true,
          shouldPlayInBackground: false,
          interruptionMode: "duckOthers",
        });

        this.moduleReady = true;
        this.initialized = true;

        if (this.config.enabled) {
          await this.preloadAllSounds();
        }
      } catch (error) {
        this.moduleReady = false;
        this.initialized = false;
        console.warn("[SoundService] Initialization failed:", error);
      } finally {
        this.initializing = null;
      }
    })();

    return this.initializing;
  }

  private async preloadAllSounds(): Promise<void> {
    for (const event of Object.keys(SOUND_ASSETS) as SoundEvent[]) {
      await this.loadSound(event);
    }
  }

  private async loadSound(event: SoundEvent): Promise<void> {
    if (!this.moduleReady || !this.config.enabled) return;
    if (this.players.has(event)) return;

    try {
      const source = this.config.sounds[event];
      const player = createAudioPlayer(source);

      player.volume = this.config.volume;
      this.players.set(event, player);
    } catch (error) {
      console.warn(`[SoundService] Failed to load ${event}:`, error);
    }
  }

  async play(event: SoundEvent): Promise<void> {
    if (!this.config.enabled) return;

    if (!this.initialized) {
      await this.initialize();
    }

    if (!this.moduleReady) return;

    let player = this.players.get(event);

    if (!player) {
      await this.loadSound(event);
      player = this.players.get(event);
    }

    if (!player) return;

    try {
      player.volume = this.config.volume;
      player.seekTo(0);
      player.play();
    } catch (error) {
      console.warn(`[SoundService] Failed to play ${event}:`, error);
    }
  }

  async stop(event: SoundEvent): Promise<void> {
    const player = this.players.get(event);
    if (!player) return;

    try {
      player.pause();
      player.seekTo(0);
    } catch (error) {
      console.warn(`[SoundService] Failed to stop ${event}:`, error);
    }
  }

  setEnabled(enabled: boolean): void {
    this.config.enabled = enabled;

    if (enabled && !this.initialized) {
      this.initialize().catch(() => {});
    }
  }

  setVolume(volume: number): void {
    this.config.volume = Math.max(0, Math.min(1, volume));

    for (const player of this.players.values()) {
      player.volume = this.config.volume;
    }
  }

  addSoundUri(event: SoundEvent, uri: string): void {
    this.config.sounds[event] = uri;
    this.unloadSound(event)
      .then(() => this.loadSound(event))
      .catch(() => {});
  }

  isEnabled(): boolean {
    return this.config.enabled && this.moduleReady;
  }

  getVolume(): number {
    return this.config.volume;
  }

  async unloadSound(event: SoundEvent): Promise<void> {
    const player = this.players.get(event);
    if (!player) return;

    try {
      player.remove();
    } catch (error) {
      console.warn(`[SoundService] Failed to unload ${event}:`, error);
    }

    this.players.delete(event);
  }

  async cleanup(): Promise<void> {
    for (const event of this.players.keys()) {
      await this.unloadSound(event);
    }

    this.initialized = false;
    this.moduleReady = false;
  }

  isSoundAvailable(event: SoundEvent): boolean {
    return this.players.has(event);
  }

  hasSoundFiles(): boolean {
    return Object.values(SOUND_ASSETS).every(Boolean);
  }
}

export const soundService = new SoundService();
