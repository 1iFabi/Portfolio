import { curvePoint, lightS, LIGHTS, MORPH, waveAmp } from './globePath'

const len = ([x, y, z]: number[]) => Math.hypot(x, y, z)

test('la curva envuelve una esfera de radio 1', () => {
  for (let t = 0; t < 20; t += 0.7) for (let s = 0; s < 6.3; s += 0.3) expect(len(curvePoint(s, t))).toBeCloseTo(1, 5)
})

test('las luces van una tras otra por la misma curva, separadas igual', () => {
  const gap = (lightS(1, 3) - lightS(0, 3) + Math.PI * 4) % (Math.PI * 2)
  expect(gap).toBeCloseTo((Math.PI * 2) / LIGHTS, 5)
})

test('la curva se aplana en un aro una vez por ciclo y se ondula entre medio', () => {
  expect(waveAmp(0)).toBeCloseTo(0, 5)
  expect(waveAmp(MORPH)).toBeCloseTo(0, 5)
  expect(waveAmp(MORPH / 2)).toBeGreaterThan(0.9)
})

test('se mueven lento: una vuelta completa tarda más de 7 segundos', () => {
  const perSecond = Math.abs(lightS(0, 1) - lightS(0, 0))
  expect((Math.PI * 2) / perSecond).toBeGreaterThan(7)
})
