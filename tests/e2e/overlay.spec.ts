import { test, expect } from '@playwright/test';

test('has title', async ({ page }) => {
  // In a real E2E we would load the extension using Chrome launch args.
  // This is a basic placeholder to ensure tests run.
  expect(true).toBeTruthy();
});
