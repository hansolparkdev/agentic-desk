export type PixelColor = string | null

export interface SpriteFrame {
  pixels: PixelColor[][]
}

export interface SpriteSheet {
  idle: SpriteFrame[]
  walking: SpriteFrame[]
  working: SpriteFrame[]
}

export type SpriteData = Record<string, SpriteSheet>

// Colors
const B = '#3B82F6'  // blue - boss/supervisor
const S = '#F8FAFC'  // skin
const D = '#92400E'  // dark brown (hair)
const T = '#1D4ED8'  // dark blue (tie/detail)
const W = '#FFFFFF'  // white
const K = '#1E293B'  // dark bg / glasses
const _ = null

// 12x12 boss sprite (blue, 정장 + 넥타이)
const bossIdle: SpriteFrame = {
  pixels: [
    [_,_,_,D,D,D,D,D,D,_,_,_],
    [_,_,D,S,S,S,S,S,S,D,_,_],
    [_,_,S,S,S,S,S,S,S,S,_,_],
    [_,_,S,K,S,S,S,K,S,S,_,_],
    [_,_,S,S,S,S,S,S,S,S,_,_],
    [_,_,_,S,S,T,T,S,S,_,_,_],
    [_,B,B,B,T,T,T,T,B,B,B,_],
    [_,B,B,B,B,B,B,B,B,B,B,_],
    [_,B,B,B,B,B,B,B,B,B,B,_],
    [_,_,B,B,_,_,_,_,B,B,_,_],
    [_,_,T,T,_,_,_,_,T,T,_,_],
    [_,_,T,T,_,_,_,_,T,T,_,_],
  ],
}

const bossWalk1: SpriteFrame = {
  pixels: [
    [_,_,_,D,D,D,D,D,D,_,_,_],
    [_,_,D,S,S,S,S,S,S,D,_,_],
    [_,_,S,S,S,S,S,S,S,S,_,_],
    [_,_,S,K,S,S,S,K,S,S,_,_],
    [_,_,S,S,S,S,S,S,S,S,_,_],
    [_,_,_,S,S,T,T,S,S,_,_,_],
    [_,B,B,B,T,T,T,T,B,B,B,_],
    [_,B,B,B,B,B,B,B,B,B,B,_],
    [_,B,B,B,B,B,B,B,B,B,B,_],
    [_,B,B,_,_,_,_,_,B,B,_,_],
    [T,T,_,_,_,_,_,_,_,T,T,_],
    [T,T,_,_,_,_,_,_,_,T,T,_],
  ],
}

const bossWalk2: SpriteFrame = {
  pixels: [
    [_,_,_,D,D,D,D,D,D,_,_,_],
    [_,_,D,S,S,S,S,S,S,D,_,_],
    [_,_,S,S,S,S,S,S,S,S,_,_],
    [_,_,S,K,S,S,S,K,S,S,_,_],
    [_,_,S,S,S,S,S,S,S,S,_,_],
    [_,_,_,S,S,T,T,S,S,_,_,_],
    [_,B,B,B,T,T,T,T,B,B,B,_],
    [_,B,B,B,B,B,B,B,B,B,B,_],
    [_,B,B,B,B,B,B,B,B,B,B,_],
    [_,_,B,B,_,_,_,_,_,B,B,_],
    [_,_,T,T,T,_,_,_,_,_,T,T],
    [_,_,T,T,T,_,_,_,_,_,T,T],
  ],
}

const bossWorking: SpriteFrame = {
  pixels: [
    [_,_,_,D,D,D,D,D,D,_,_,_],
    [_,_,D,S,S,S,S,S,S,D,_,_],
    [_,_,S,S,S,S,S,S,S,S,_,_],
    [_,_,S,K,S,S,S,K,S,S,_,_],
    [_,_,S,S,S,S,S,S,S,S,_,_],
    [_,_,_,S,S,T,T,S,S,_,_,_],
    [_,B,B,B,T,T,T,T,B,B,B,_],
    [B,B,B,B,B,B,B,B,B,B,B,B],
    [_,B,B,B,B,B,B,B,B,B,B,_],
    [_,_,B,B,_,_,_,_,B,B,_,_],
    [_,_,T,T,_,_,_,_,T,T,_,_],
    [_,_,T,T,_,_,_,_,T,T,_,_],
  ],
}

// 12x12 supervisor (blue, 셔츠 + 안경)
const supervisorIdle: SpriteFrame = {
  pixels: [
    [_,_,_,D,D,D,D,D,_,_,_,_],
    [_,_,D,S,S,S,S,S,D,_,_,_],
    [_,_,S,S,S,S,S,S,S,S,_,_],
    [_,_,S,K,K,S,K,K,S,S,_,_],
    [_,_,S,K,S,S,S,K,S,S,_,_],
    [_,_,_,S,S,S,S,S,S,_,_,_],
    [_,B,B,B,W,B,B,B,B,B,B,_],
    [_,B,B,B,B,B,B,B,B,B,B,_],
    [_,B,B,B,B,B,B,B,B,B,B,_],
    [_,_,B,B,_,_,_,_,B,B,_,_],
    [_,_,T,T,_,_,_,_,T,T,_,_],
    [_,_,T,T,_,_,_,_,T,T,_,_],
  ],
}

const supervisorWalk1: SpriteFrame = {
  pixels: [
    [_,_,_,D,D,D,D,D,_,_,_,_],
    [_,_,D,S,S,S,S,S,D,_,_,_],
    [_,_,S,S,S,S,S,S,S,S,_,_],
    [_,_,S,K,K,S,K,K,S,S,_,_],
    [_,_,S,K,S,S,S,K,S,S,_,_],
    [_,_,_,S,S,S,S,S,S,_,_,_],
    [_,B,B,B,W,B,B,B,B,B,B,_],
    [_,B,B,B,B,B,B,B,B,B,B,_],
    [_,B,B,B,B,B,B,B,B,B,B,_],
    [_,B,B,_,_,_,_,_,B,B,_,_],
    [T,T,_,_,_,_,_,_,_,T,T,_],
    [T,T,_,_,_,_,_,_,_,T,T,_],
  ],
}

const supervisorWalk2: SpriteFrame = {
  pixels: [
    [_,_,_,D,D,D,D,D,_,_,_,_],
    [_,_,D,S,S,S,S,S,D,_,_,_],
    [_,_,S,S,S,S,S,S,S,S,_,_],
    [_,_,S,K,K,S,K,K,S,S,_,_],
    [_,_,S,K,S,S,S,K,S,S,_,_],
    [_,_,_,S,S,S,S,S,S,_,_,_],
    [_,B,B,B,W,B,B,B,B,B,B,_],
    [_,B,B,B,B,B,B,B,B,B,B,_],
    [_,B,B,B,B,B,B,B,B,B,B,_],
    [_,_,B,B,_,_,_,_,_,B,B,_],
    [_,_,T,T,T,_,_,_,_,_,T,T],
    [_,_,T,T,T,_,_,_,_,_,T,T],
  ],
}

const supervisorWorking: SpriteFrame = {
  pixels: [
    [_,_,_,D,D,D,D,D,_,_,_,_],
    [_,_,D,S,S,S,S,S,D,_,_,_],
    [_,_,S,S,S,S,S,S,S,S,_,_],
    [_,_,S,K,K,S,K,K,S,S,_,_],
    [_,_,S,K,S,S,S,K,S,S,_,_],
    [_,_,_,S,S,S,S,S,S,_,_,_],
    [_,B,B,B,W,B,B,B,B,B,B,_],
    [B,B,B,B,B,B,B,B,B,B,B,B],
    [_,B,B,B,B,B,B,B,B,B,B,_],
    [_,_,B,B,_,_,_,_,B,B,_,_],
    [_,_,T,T,_,_,_,_,T,T,_,_],
    [_,_,T,T,_,_,_,_,T,T,_,_],
  ],
}

// 12x12 installer (purple, 작업복 + 렌치)
const R = '#A855F7'  // purple main
const RD = '#7C3AED' // dark purple

const installerIdle: SpriteFrame = {
  pixels: [
    [_,_,_,D,D,D,D,_,_,_,_,_],
    [_,_,D,S,S,S,S,D,_,_,_,_],
    [_,_,S,S,S,S,S,S,_,_,_,_],
    [_,_,S,K,S,S,K,S,_,_,_,_],
    [_,_,S,S,S,S,S,S,_,_,_,_],
    [_,_,_,S,S,S,S,_,_,_,_,_],
    [_,R,R,R,R,R,R,R,R,R,_,_],
    [_,R,R,R,R,R,R,R,R,R,_,W],
    [_,R,R,R,R,R,R,R,R,R,W,W],
    [_,_,R,R,_,_,_,R,R,_,_,W],
    [_,_,RD,RD,_,_,_,RD,RD,_,_,_],
    [_,_,RD,RD,_,_,_,RD,RD,_,_,_],
  ],
}

const installerWalk1: SpriteFrame = {
  pixels: [
    [_,_,_,D,D,D,D,_,_,_,_,_],
    [_,_,D,S,S,S,S,D,_,_,_,_],
    [_,_,S,S,S,S,S,S,_,_,_,_],
    [_,_,S,K,S,S,K,S,_,_,_,_],
    [_,_,S,S,S,S,S,S,_,_,_,_],
    [_,_,_,S,S,S,S,_,_,_,_,_],
    [_,R,R,R,R,R,R,R,R,R,_,_],
    [_,R,R,R,R,R,R,R,R,R,_,W],
    [_,R,R,R,R,R,R,R,R,R,W,W],
    [_,R,R,_,_,_,_,_,R,R,_,W],
    [RD,RD,_,_,_,_,_,_,_,RD,RD,_],
    [RD,RD,_,_,_,_,_,_,_,RD,RD,_],
  ],
}

const installerWalk2: SpriteFrame = {
  pixels: [
    [_,_,_,D,D,D,D,_,_,_,_,_],
    [_,_,D,S,S,S,S,D,_,_,_,_],
    [_,_,S,S,S,S,S,S,_,_,_,_],
    [_,_,S,K,S,S,K,S,_,_,_,_],
    [_,_,S,S,S,S,S,S,_,_,_,_],
    [_,_,_,S,S,S,S,_,_,_,_,_],
    [_,R,R,R,R,R,R,R,R,R,_,_],
    [_,R,R,R,R,R,R,R,R,R,_,W],
    [_,R,R,R,R,R,R,R,R,R,W,W],
    [_,_,R,R,_,_,_,_,_,R,R,W],
    [_,_,RD,RD,RD,_,_,_,_,_,RD,RD],
    [_,_,RD,RD,RD,_,_,_,_,_,RD,RD],
  ],
}

const installerWorking: SpriteFrame = {
  pixels: [
    [_,_,_,D,D,D,D,_,_,_,_,_],
    [_,_,D,S,S,S,S,D,_,_,_,_],
    [_,_,S,S,S,S,S,S,_,_,_,_],
    [_,_,S,K,S,S,K,S,_,_,_,_],
    [_,_,S,S,S,S,S,S,_,_,_,_],
    [_,_,_,S,S,S,S,_,_,_,_,_],
    [_,R,R,R,R,R,R,R,R,R,_,_],
    [R,R,R,R,R,R,R,R,R,R,_,W],
    [_,R,R,R,R,R,R,R,R,R,W,W],
    [_,_,R,R,_,_,_,R,R,_,_,W],
    [_,_,RD,RD,_,_,_,RD,RD,_,_,_],
    [_,_,RD,RD,_,_,_,RD,RD,_,_,_],
  ],
}

// 12x12 file_manager (green, 셔츠 + 폴더)
const GM = '#22C55E'  // green main
const GD = '#15803D'  // dark green

const fileManagerIdle: SpriteFrame = {
  pixels: [
    [_,_,D,D,D,D,D,D,_,_,_,_],
    [_,D,S,S,S,S,S,S,D,_,_,_],
    [_,S,S,S,S,S,S,S,S,_,_,_],
    [_,S,K,S,S,S,K,S,S,_,_,_],
    [_,S,S,S,S,S,S,S,S,_,_,_],
    [_,_,S,S,S,S,S,S,_,_,_,_],
    [_,GM,GM,GM,GM,GM,GM,GM,GM,GM,_,_],
    [_,GM,GM,GM,GM,GM,GM,GM,GM,GM,_,_],
    [GM,GM,GM,GM,GM,GM,GM,GM,GM,GM,_,_],
    [_,_,GM,GM,_,_,GM,GM,_,_,_,_],
    [_,_,GD,GD,_,_,GD,GD,_,_,_,_],
    [_,_,GD,GD,_,_,GD,GD,_,_,_,_],
  ],
}

const fileManagerWalk1: SpriteFrame = {
  pixels: [
    [_,_,D,D,D,D,D,D,_,_,_,_],
    [_,D,S,S,S,S,S,S,D,_,_,_],
    [_,S,S,S,S,S,S,S,S,_,_,_],
    [_,S,K,S,S,S,K,S,S,_,_,_],
    [_,S,S,S,S,S,S,S,S,_,_,_],
    [_,_,S,S,S,S,S,S,_,_,_,_],
    [_,GM,GM,GM,GM,GM,GM,GM,GM,GM,_,_],
    [_,GM,GM,GM,GM,GM,GM,GM,GM,GM,_,_],
    [GM,GM,GM,GM,GM,GM,GM,GM,GM,GM,_,_],
    [_,GM,GM,_,_,_,_,GM,GM,_,_,_],
    [GD,GD,_,_,_,_,GD,GD,_,_,_,_],
    [GD,GD,_,_,_,_,GD,GD,_,_,_,_],
  ],
}

const fileManagerWalk2: SpriteFrame = {
  pixels: [
    [_,_,D,D,D,D,D,D,_,_,_,_],
    [_,D,S,S,S,S,S,S,D,_,_,_],
    [_,S,S,S,S,S,S,S,S,_,_,_],
    [_,S,K,S,S,S,K,S,S,_,_,_],
    [_,S,S,S,S,S,S,S,S,_,_,_],
    [_,_,S,S,S,S,S,S,_,_,_,_],
    [_,GM,GM,GM,GM,GM,GM,GM,GM,GM,_,_],
    [_,GM,GM,GM,GM,GM,GM,GM,GM,GM,_,_],
    [GM,GM,GM,GM,GM,GM,GM,GM,GM,GM,_,_],
    [_,_,GM,GM,_,_,_,_,GM,GM,_,_],
    [_,_,GD,GD,GD,_,_,GD,GD,GD,_,_],
    [_,_,GD,GD,GD,_,_,GD,GD,GD,_,_],
  ],
}

const fileManagerWorking: SpriteFrame = {
  pixels: [
    [_,_,D,D,D,D,D,D,_,_,_,_],
    [_,D,S,S,S,S,S,S,D,_,_,_],
    [_,S,S,S,S,S,S,S,S,_,_,_],
    [_,S,K,S,S,S,K,S,S,_,_,_],
    [_,S,S,S,S,S,S,S,S,_,_,_],
    [_,_,S,S,S,S,S,S,_,_,_,_],
    [_,GM,GM,GM,GM,GM,GM,GM,GM,GM,_,_],
    [GM,GM,GM,GM,GM,GM,GM,GM,GM,GM,_,_],
    [GM,GM,GM,GM,GM,GM,GM,GM,GM,GM,_,_],
    [_,_,GM,GM,_,_,GM,GM,_,_,_,_],
    [_,_,GD,GD,_,_,GD,GD,_,_,_,_],
    [_,_,GD,GD,_,_,GD,GD,_,_,_,_],
  ],
}

export const SPRITE_DATA: SpriteData = {
  boss: {
    idle: [bossIdle],
    walking: [bossWalk1, bossWalk2],
    working: [bossWorking],
  },
  supervisor: {
    idle: [supervisorIdle],
    walking: [supervisorWalk1, supervisorWalk2],
    working: [supervisorWorking],
  },
  installer: {
    idle: [installerIdle],
    walking: [installerWalk1, installerWalk2],
    working: [installerWorking],
  },
  file_manager: {
    idle: [fileManagerIdle],
    walking: [fileManagerWalk1, fileManagerWalk2],
    working: [fileManagerWorking],
  },
}
