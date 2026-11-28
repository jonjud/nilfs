import { Engine } from '../../src/index.js';
import { movement } from '../../modules/movement.js';
import { input } from '../../modules/input.js';
import { render2d } from '../../modules/render2d.js';
import { dodge } from './dodge.js';
import { start } from '../../host/browser.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const engine = new Engine()
  .use(movement)
  .use(input())
  .use(render2d({ ctx, width: canvas.width, height: canvas.height }))
  .use(dodge({ width: canvas.width, height: canvas.height, seed: Date.now() }));

engine.services.get('input').attach(window);
start(engine);
