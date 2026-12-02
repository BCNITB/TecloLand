import type { Component } from 'svelte';
import type { Route } from '../../core/router/router';
import Adults from './Adults.svelte';
import Game from './Game.svelte';
import GameDemo from './GameDemo.svelte';
import Games from './Games.svelte';
import Home from './Home.svelte';
import KeyTest from './KeyTest.svelte';
import Lesson from './Lesson.svelte';
import Lessons from './Lessons.svelte';
import Profile from './Profile.svelte';
import Settings from './Settings.svelte';
import SpeedTest from './SpeedTest.svelte';
import VoiceTest from './VoiceTest.svelte';

export const SCREENS: Record<Route, Component> = {
  home: Home,
  lessons: Lessons,
  lesson: Lesson,
  games: Games,
  game: Game,
  speedTest: SpeedTest,
  profile: Profile,
  adults: Adults,
  settings: Settings,
  voiceTest: VoiceTest,
  keyTest: KeyTest,
  gameDemo: GameDemo,
};
