import { expect, test } from '@playwright/test'

const SIZES = [
  { name: '360x740', width: 360, height: 740 },
  { name: '768x1024', width: 768, height: 1024 },
  { name: '1440x900', width: 1440, height: 900 },
]

for (const size of SIZES) {
  test(`layout holds at ${size.name}`, async ({ browser }) => {
    const isDesktop = size.width >= 1024
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      hasTouch: !isDesktop,
      isMobile: !isDesktop,
    })
    const page = await context.newPage()
    const problems: string[] = []
    page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && problems.push(m.text()))
    page.on('pageerror', (e) => problems.push(e.message))

    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'I made you something…' })).toBeVisible()
    await page.waitForTimeout(800)

    // card centred, no horizontal scroll
    const card = (await page.locator('.paper-card').boundingBox())!
    const centre = card.x + card.width / 2
    expect(Math.abs(centre - size.width / 2)).toBeLessThan(12)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)

    // every visible button is a comfortable touch target
    for (const btn of await page.getByRole('button').all()) {
      const b = await btn.boundingBox()
      if (b) expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(44)
    }

    if (isDesktop) await page.mouse.move(size.width * 0.7, size.height * 0.3, { steps: 8 })
    await page.screenshot({ path: `screenshots/viewport-${size.name}.png` })
    expect(problems, problems.join('\n')).toEqual([])
    await context.close()
  })
}

test('reduced motion still completes the story', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } })
  const page = await context.newPage()
  const problems: string[] = []
  page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && problems.push(m.text()))
  await page.goto('/')
  const click = async (name: string | RegExp) => {
    const b = page.getByRole('button', { name })
    await expect(b).toBeVisible()
    await b.click()
  }
  await click('Reveal it for me')
  await click('Continue ♥')
  await expect(page.getByRole('heading', { name: 'Hey Cutiepie' })).toBeVisible()
  await click('Continue ♥')
  await expect(page.getByText(/I know I hurt you/)).toBeVisible()
  await click('Next')
  await expect(page.getByRole('heading', { name: /Little things/ })).toBeVisible()
  for (let i = 0; i < 3; i++) await page.getByTestId(`note-${i}`).click()
  await page.getByTestId('forgive').click()
  await expect(page.getByRole('heading', { name: 'Thank you for forgiving me ♥' })).toBeVisible({ timeout: 6000 })
  expect(problems, problems.join('\n')).toEqual([])
  await context.close()
})

test('desktop: Not yet dodges a little but stays clickable', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await context.newPage()
  await page.goto('/')
  const click = async (name: string) => {
    const b = page.getByRole('button', { name })
    await expect(b).toBeVisible()
    await b.click({ force: true })
  }
  await click('Reveal it for me')
  await click('Continue ♥')
  await expect(page.getByRole('heading', { name: 'Hey Cutiepie' })).toBeVisible()
  await click('Continue ♥')
  await expect(page.getByText(/I know I hurt you/)).toBeVisible()
  await click('Next')
  await expect(page.getByRole('heading', { name: /Little things/ })).toBeVisible()
  for (let i = 0; i < 3; i++) await page.getByTestId(`note-${i}`).click({ force: true })
  const notYet = page.getByTestId('not-yet')
  await expect(page.getByRole('heading', { name: 'From my heart…' })).toBeVisible({ timeout: 5000 })
  // a real user chasing the button: hover, wait for it to settle, click
  for (let i = 0; i < 5; i++) {
    for (let tries = 0; tries < 3; tries++) {
      const b = (await notYet.boundingBox())!
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 4 })
      await page.waitForTimeout(450)
    }
    const b = (await notYet.boundingBox())!
    expect(b.x).toBeGreaterThanOrEqual(0)
    expect(b.x + b.width).toBeLessThanOrEqual(1440)
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2)
    await page.waitForTimeout(400)
  }
  await expect(page.getByText("Okay… I'll wait right here.")).toBeVisible()
  await page.screenshot({ path: 'screenshots/desktop-forgive.png' })
  await context.close()
})
