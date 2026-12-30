import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';


/* a window on top of everything hears the keys first */
const topKey = { f: null }; addEventListener('keydown', e => topKey.f && topKey.f(e), true);
