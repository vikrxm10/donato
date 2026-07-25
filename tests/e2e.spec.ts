import { test, expect } from "@playwright/test";

test.describe("DONATO Full Stack E2E flows", () => {
  
  test("Landing Page renders brand titles and animated timeline", async ({ page }) => {
    // Navigate to homepage
    await page.goto("http://localhost:3000/");
    
    // Check main title
    const mainTitle = page.locator("h1");
    await expect(mainTitle).toContainText("Make Every Donation Count");
    
    // Check animated timelines are rendering
    const timelineStep = page.locator("text=Onboard & Register");
    await expect(timelineStep).toBeVisible();
  });

  test("Donor browse causes directory matches approved list", async ({ page }) => {
    // Navigate to browse causas
    await page.goto("http://localhost:3000/donor");
    
    // Check search placeholder
    const searchInput = page.locator("input[placeholder*='Search']");
    await expect(searchInput).toBeVisible();
    
    // Check list structure is present
    const categorySelector = page.locator("text=Medical Relief");
    await expect(categorySelector).toBeVisible();
  });

  test("Switching roles simulates authentication profiles", async ({ page }) => {
    await page.goto("http://localhost:3000/");
    
    // Switch to Admin
    const roleSelector = page.locator("text=TEST ROLES");
    await roleSelector.click();
    
    const adminLink = page.locator("text=Admin Control Panel");
    await adminLink.click();
    
    // Redirect should land on admin panel
    await page.waitForURL("**/admin");
    const adminHeader = page.locator("h3:has-text('SaaS Fee Settings')");
    await expect(adminHeader).toBeVisible();
  });
});
