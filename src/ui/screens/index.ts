import type { Component } from 'svelte';
import type { Route } from '../../core/router/router';
import Games from './Games.svelte';
import Home from './Home.svelte';
import KeyTest from './KeyTest.svelte';
import Lessons from './Lessons.svelte';
import Profile from './Profile.svelte';
import Settings from './Settings.svelte';
import VoiceTest from './VoiceTest.svelte';

export const SCREENS: Record<Route, Component> = {
  home: Home,
  lessons: Lessons,
  games: Games,
  profile: Profile,
  settings: Settings,
  voiceTest: VoiceTest,
  keyTest: KeyTest,
};
