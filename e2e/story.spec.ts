import { expect, test, type Page } from '@playwright/test'

/** Collect every console error/warning + page error so the run fails on any. */
function watchConsole(page: Page) {
  const problems: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error' || msg.type() === 'warning') problems.push(`[${msg.type()}] ${msg.text()}`)
  })
  page.on('pageerror', (err) => problems.push(`[pageerror] ${err.message}`))
  return problems
}

const shot = (page: Page, name: string) => page.screenshot({ path: `screenshots/${name}.png` })

// Cards "breathe" and buttons pulse forever, so Playwright's stability check never settles.
// We assert visibility first, then click without waiting for stillness.
async function tap(page: Page, locator: ReturnType<Page['locator']>) {
  await expect(locator).toBeVisible()
  await locator.click({ force: true })
}

test('walks through the whole apology story', async ({ page }) => {
  const problems = watchConsole(page)
  await page.goto('/')

  // 1 · Scratch card
  await expect(page.getByRole('heading', { name: 'I made you something…' })).toBeVisible()
  await page.waitForTimeout(900)
  await shot(page, '1-scratch')
  await tap(page, page.getByRole('button', { name: 'Reveal it for me' }))
  const continue1 = page.getByRole('button', { name: 'Continue ♥' })
  await expect(continue1).toBeVisible({ timeout: 5000 })
  await page.waitForTimeout(700)
  await shot(page, '1b-scratch-revealed')
  await tap(page, continue1)

  // 2 · Hey Cutiepie
  await expect(page.getByRole('heading', { name: 'Hey Cutiepie' })).toBeVisible()
  await page.waitForTimeout(1100)
  await shot(page, '2-hey')
  await tap(page, page.getByRole('button', { name: 'Continue ♥' }))

  // 3 · The confession
  const next = page.getByRole('button', { name: 'Next' })
  await expect(next).toBeVisible()
  await page.waitForTimeout(1200)
  await shot(page, '3-hurt')
  await tap(page, next)

  // 4 · Little things – tap all three notes
  await expect(page.getByRole('heading', { name: 'Little things I want to tell you…' })).toBeVisible()
  await page.waitForTimeout(600)
  for (let i = 0; i < 3; i++) {
    await tap(page, page.getByTestId(`note-${i}`))
    await page.waitForTimeout(350)
  }
  await expect(page.getByText('3/3 ♥')).toBeVisible()
  await shot(page, '4-little-things')

  // 5 · Forgive / Not yet
  await expect(page.getByRole('heading', { name: 'From my heart…' })).toBeVisible({ timeout: 5000 })
  await page.waitForTimeout(800)
  await shot(page, '5-forgive')
  const forgive = page.getByTestId('forgive')
  const pill = forgive.locator('.pill')
  const before = (await pill.boundingBox())!.width
  for (let i = 0; i < 4; i++) {
    await tap(page, page.getByTestId('not-yet'))
    await page.waitForTimeout(450)
  }
  await page.waitForTimeout(700)
  const after = (await pill.boundingBox())!.width
  expect(after).toBeGreaterThan(before * 2)
  expect(after).toBeLessThanOrEqual(390)
  await expect(page.getByText("Okay… I'll wait right here.")).toBeVisible()
  await shot(page, '5b-forgive-grown')

  // no horizontal scroll even with the giant button
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(0)

  await tap(page, forgive)

  // 6 · Letter
  await expect(page.getByRole('heading', { name: 'Thank you for forgiving me ♥' })).toBeVisible({ timeout: 6000 })
  await page.waitForTimeout(3000)
  await shot(page, '6-letter-typing')
  await page.getByTestId('letter').click({ force: true })
  await expect(page.getByTestId('typed-text')).toContainText('Thank you for forgiving me.')
  await expect(page.getByTestId('typed-text')).toContainText('— Me')
  await page.waitForTimeout(800)
  await shot(page, '6b-letter')

  // Replay → back to the start
  await tap(page, page.getByRole('button', { name: 'Replay ↺' }))
  await expect(page.getByRole('heading', { name: 'I made you something…' })).toBeVisible({ timeout: 5000 })
  await expect(page.getByRole('button', { name: 'Reveal it for me' })).toBeVisible()

  expect(problems, problems.join('\n')).toEqual([])
})

test('URL params personalise the names', async ({ page }) => {
  const problems = watchConsole(page)
  await page.goto('/?to=Ayesha&from=Ali')
  await tap(page, page.getByRole('button', { name: 'Reveal it for me' }))
  await tap(page, page.getByRole('button', { name: 'Continue ♥' }))
  await expect(page.getByRole('heading', { name: 'Hey Ayesha' })).toBeVisible()
  await expect(page).toHaveTitle(/Ayesha/)
  expect(problems, problems.join('\n')).toEqual([])
})

test('scratching with a finger reveals the message', async ({ page }) => {
  const problems = watchConsole(page)
  await page.goto('/')
  const canvas = page.getByTestId('scratch-canvas')
  await expect(canvas).toBeVisible()
  await page.waitForTimeout(500)
  const box = (await canvas.boundingBox())!
  // drag back and forth across the card with the mouse (pointer events)
  await page.mouse.move(box.x + 4, box.y + 6)
  await page.mouse.down()
  const rows = 6
  for (let r = 0; r <= rows; r++) {
    const y = box.y + 6 + ((box.height - 12) * r) / rows
    await page.mouse.move(r % 2 ? box.x + 4 : box.x + box.width - 4, y, { steps: 12 })
  }
  await page.mouse.up()
  await page.waitForTimeout(400)
  await shot(page, '1c-scratched-by-hand')
  await expect(page.getByRole('button', { name: 'Continue ♥' })).toBeVisible({ timeout: 4000 })
  expect(problems, problems.join('\n')).toEqual([])
})

test('background music file starts after the first tap and follows the mute toggle', async ({ page }) => {
  const problems = watchConsole(page)
  await page.addInitScript(() => {
    // expose created <audio> elements so the test can inspect them
    const Orig = window.Audio
    ;(window as unknown as { __audio: HTMLAudioElement[] }).__audio = []
    window.Audio = function (src?: string) {
      const a = new Orig(src)
      ;(window as unknown as { __audio: HTMLAudioElement[] }).__audio.push(a)
      return a
    } as unknown as typeof Audio
  })
  await page.goto('/')
  const track = page.waitForResponse((r) => r.url().includes('audio/love-story.mp3'))
  await page.getByRole('button', { name: 'Reveal it for me' }).click({ force: true })
  expect((await track).status()).toBeLessThan(400)

  const state = () =>
    page.evaluate(() => {
      const a = (window as unknown as { __audio: HTMLAudioElement[] }).__audio[0]
      return a ? { paused: a.paused, loop: a.loop, volume: a.volume } : null
    })
  await expect.poll(async () => (await state())?.paused, { timeout: 5000 }).toBe(false)
  await page.waitForTimeout(2000)
  const playing = (await state())!
  expect(playing.loop).toBe(true)
  expect(playing.volume).toBeGreaterThan(0.2)

  await page.getByRole('button', { name: 'Mute sound' }).click({ force: true })
  await expect.poll(async () => (await state())?.paused, { timeout: 3000 }).toBe(true)
  await page.getByRole('button', { name: 'Turn sound on' }).click({ force: true })
  await expect.poll(async () => (await state())?.paused, { timeout: 3000 }).toBe(false)
  expect(problems, problems.join('\n')).toEqual([])
})
