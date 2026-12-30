/* Apex GP - game data: teams, circuits, themes. MIT License. */
(function () {
  'use strict';
  var GP = window.GP || (window.GP = {});

  GP.TEAMS = [
    { id: 'nova', name: 'Scuderia Nova', short: 'NOV', color: '#d81e2c', dark: '#8c1019', accent: '#ffd166', text: '#ffffff', number: 7 },
    { id: 'silber', name: 'Silberpfeil GP', short: 'SIL', color: '#c7ccd4', dark: '#6f7680', accent: '#00d2be', text: '#15171c', number: 12 },
    { id: 'cobalt', name: 'Cobalt Racing', short: 'COB', color: '#1f4fd8', dark: '#12308a', accent: '#ffd23f', text: '#ffffff', number: 21 },
    { id: 'papaya', name: 'Papaya Works', short: 'PAP', color: '#ff7a1a', dark: '#b34a00', accent: '#1b1f3a', text: '#15171c', number: 5 },
    { id: 'verda', name: 'Verda Corse', short: 'VER', color: '#0f9d58', dark: '#075e34', accent: '#ffeb3b', text: '#ffffff', number: 27 },
    { id: 'midnight', name: 'Midnight Bull', short: 'MID', color: '#26326a', dark: '#0a1028', accent: '#e63946', text: '#ffffff', number: 31 }
  ];

  GP.POINTS = [25, 18, 15, 12, 10, 8];

  function theme(o) { return o; }

  GP.TRACKS = [
    {
      id: 'verde', name: 'Valle Verde', place: 'Tuscany', kicks: 1, kind: 'park', seed: 11, laps: 3,
      blurb: 'A flowing park circuit with fast sweepers. A good place to learn.',
      theme: theme({
        id: 'verde', sky: ['#2f7cc4', '#7fc0ea', '#d6efff'], fog: '#cfe4ee', fogDensity: 4,
        road: ['#4c5158', '#464b52'], grass: ['#3a8a43', '#34803c'], rumble: ['#d83b3b', '#f5f5f5'],
        line: '#f4f4f4', mountain: '#6fa58f', mountainFar: '#9cc3b8', sun: '#fff7d6', night: false,
        standRoof: '#d83b3b', board: ['#d83b3b', '#1f6fd0', '#f2b705', '#181818']
      }),
      pieces: [
        { n: 120 }, { n: 70, c: 2.2 }, { n: 60 }, { n: 70, c: -2.8 }, { n: 40, y: 7 }, { n: 80 },
        { n: 90, c: 3.6, y: 5 }, { n: 50 }, { n: 60, c: -2.4 }, { n: 40, y: -7 }, { n: 70 },
        { n: 80, c: 2.6 }, { n: 50 }, { n: 70, c: -3.2, y: -5 }, { n: 60, c: 2.0 }, { n: 90 }
      ]
    },
    {
      id: 'dune', name: 'Dune Coast', place: 'Al Waha', kicks: 2, kind: 'desert', seed: 23, laps: 3,
      blurb: 'Sunset sweepers and sand on both sides. Keep it on the road.',
      theme: theme({
        id: 'dune', sky: ['#e9763d', '#f9b45a', '#ffe6b8'], fog: '#f6d7a6', fogDensity: 4.2,
        road: ['#5c534a', '#554c44'], grass: ['#d9a55c'