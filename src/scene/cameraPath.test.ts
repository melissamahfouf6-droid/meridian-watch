import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { cameraAt, isStudio } from './cameraPath.ts'

describe('camera path', () => {
  it('starts on the hero and ends in the studio', () => {
    const start = cameraAt(0, false)
    const end = cameraAt(1, false)
    assert.equal(start.position[2] > 4, true)
    assert.equal(end.position[2] > 3, true)
    assert.equal(end.position[1] > 1, true)
    assert.equal(isStudio(0.5), false)
    assert.equal(isStudio(0.95), true)
  })

  it('pulls the mobile camera back from the dial', () => {
    const desktop = cameraAt(0.33, false)
    const mobile = cameraAt(0.33, true)
    assert.equal(mobile.position[2] > desktop.position[2], true)
  })
})
