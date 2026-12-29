// Headless Chrome drops a programmatic download after ten downloads on one page.
// A dropped click produces no file. Wait for the button, listen before clicking,
// and retry once only after Chrome's download window has reopened.
export async function downloadFromButton(page, button) {
  await button.waitFor({ state: 'visible' });
  if (await button.isDisabled()) throw new Error('download button is disabled');
  for (let attempt = 0; attempt < 2; attempt++) {
    const pending = page.waitForEvent('download', { timeout: 8000 });
    await button.click();
    try {
      return await pending;
    } catch (error) {
      if (attempt === 1) throw error;
      await page.waitForTimeout(1200);
      if (await button.isDisabled()) throw new Error('download button became disabled');
    }
  }
}
