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
        road: ['#5c534a', '#554c44'], grass: ['#d9a55c', '#cf9a52'], rumble: ['#c8352f', '#f6efe2'],
        line: '#f6efe2', mountain: '#b9774a', mountainFar: '#d59a63', sun: '#fff1c9', night: false,
        standRoof: '#c8352f', board: ['#c8352f', '#1f6fd0', '#f2b705', '#181818']
      }),
      pieces: [
        { n: 110 }, { n: 60, c: 3.0, y: 8 }, { n: 50, c: -2.0 }, { n: 80 }, { n: 70, c: -3.8 },
        { n: 40, y: -10 }, { n: 60, c: 2.5 }, { n: 90 }, { n: 80, c: 4.2, y: 6 }, { n: 50, c: -2.5 },
        { n: 50 }, { n: 70, c: -3.4, y: -4 }, { n: 70, c: 3.0 }, { n: 60 }, { n: 70, c: -2.6 },
        { n: 60, c: 2.2 }, { n: 70 }
      ]
    },
    {
      id: 'monte', name: 'Monte Corvo', place: 'Serra Verde', kicks: 3, kind: 'forest', seed: 37, laps: 3,
      blurb: 'A tight mountain roller coaster through pine forest. Hard on tyres.',
      theme: theme({
        id: 'monte', sky: ['#5d87ad', '#a9c7de', '#e6f0f6'], fog: '#c9d8e2', fogDensity: 4.4,
        road: ['#4a4e54', '#44484e'], grass: ['#2f6b3c', '#2a6237'], rumble: ['#cc3333', '#eeeeee'],
        line: '#eeeeee', mountain: '#527a63', mountainFar: '#86a898', sun: '#f2f6ff', night: false,
        standRoof: '#1f6b4a', board: ['#1f6b4a', '#cc3333', '#f2b705', '#181818']
      }),
      pieces: [
        { n: 100 }, { n: 60, c: 2.6, y: 10 }, { n: 50, c: -4.0 }, { n: 40, c: 3.4, y: 6 }, { n: 50, c: -2.2 },
        { n: 60, y: -8 }, { n: 60, c: 4.4 }, { n: 50, c: -3.6, y: -4 }, { n: 50, c: 2.4 }, { n: 70 },
        { n: 60, c: -4.2, y: -4 }, { n: 40, c: 3.2 }, { n: 60, c: -2.8, y: 6 }, { n: 50, c: 2.2 },
        { n: 60, y: -6 }, { n: 60, c: -3.0 }, { n: 60, c: 3.2 }, { n: 80 }
      ]
    },
    {
      id: 'harbor', name: 'Harbor Lights', place: 'Port Callisto', kicks: 2, kind: 'city', seed: 41, laps: 3,
      blurb: 'A night race between glowing towers. Flat, fast and tight.',
      theme: theme({
        id: 'harbor', sky: ['#060a1c', '#141b40', '#2b2460'], fog: '#151a38', fogDensity: 4.4,
        road: ['#363a4e', '#313548'], grass: ['#1a2032', '#171c2c'], rumble: ['#d02b52', '#e8ecff'],
        line: '#cfd6ff', mountain: '#0c1024', mountainFar: '#151b3a', sun: '#d9dcff', night: true,
        standRoof: '#7a2bd0', board: ['#e63976', '#2bd1e6', '#f2c14e', '#7a2bd0']
      }),
      pieces: [
        { n: 100 }, { n: 80 }, { n: 70, c: -3.4, y: 5 }, { n: 50 }, { n: 60, c: 4.0 },
        { n: 50, c: -2.0, y: -5 }, { n: 80 }, { n: 60, c: 3.0 }, { n: 40 }, { n: 70, c: -4.4, y: 4 },
        { n: 50, c: 2.4 }, { n: 60 }, { n: 70, c: 3.2, y: -4 }, { n: 60, c: -2.6 }, { n: 60 },
        { n: 80, c: 2.2 }, { n: 70 }
      ]
    },
    {
      id: 'alpine', name: 'Alpine Ring', place: 'High Pass', kicks: 3, kind: 'snow', seed: 53, laps: 3,
      blurb: 'Long straights at the top of the world. Top speed wins here.',
      theme: theme({
        id: 'alpine', sky: ['#4f8fd0', '#9cc9ea', '#eaf6ff'], fog: '#e2eef7', fogDensity: 4.2,
        road: ['#4b4e55', '#454850'], grass: ['#e8eef3', '#dde6ec'], rumble: ['#d0353a', '#f7f7f7'],
        line: '#ffffff', mountain: '#8fa9c2', mountainFar: '#b9cfe0', sun: '#fffbe8', night: false,
        standRoof: '#2c6fb5', board: ['#2c6fb5', '#d0353a', '#f2b705', '#181818']
      }),
      pieces: [
        { n: 130 }, { n: 100, c: 1.8, y: 10 }, { n: 70 }, { n: 90, c: -3.0 }, { n: 60, c: 2.2, y: -10 },
        { n: 110 }, { n: 80, c: 3.6, y: 8 }, { n: 50 }, { n: 90, c: -2.6 }, { n: 60, y: -8 },
        { n: 90, c: 2.8 }, { n: 80 }, { n: 80, c: -3.4 }, { n: 80, c: 2.4 }, { n: 100 },
        { n: 60, c: -1.8 }, { n: 80 }
      ]
    }
  ];

  GP.findTrack = function (id) {
    for (var i = 0; i < GP.TRACKS.length; i++) if (GP.TRACKS[i].id === id) return GP.TRACKS[i];
    return GP.TRACKS[0];
  };
  GP.findTeam = function (id) {
    for (var i = 0; i < GP.TEAMS.length; i++) if (GP.TEAMS[i].id === id) return GP.TEAMS[i];
    return GP.TEAMS[0];
  };
})();
