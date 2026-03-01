import { chromium } from 'playwright';

(async () => {
    try {
        const browser = await chromium.launch({ headless: true });
        const page = await browser.newPage();

        page.on('console', msg => {
            if (msg.type() === 'error') {
                console.log('BROWSER ERROR:', msg.text());
            } else {
                console.log('BROWSER LOG:', msg.text());
            }
        });
        page.on('pageerror', error => console.log('PAGE UNCAUGHT ERROR:', error.message));

        console.log('Navigating to auth page...');
        await page.goto('http://localhost:5173/auth', { waitUntil: 'networkidle' });

        console.log('Filling phone number...');
        await page.fill('input[type="tel"]', '9876543210');
        await page.keyboard.press('Enter');
        await page.waitForTimeout(1500);

        console.log('Filling OTP...');
        const demoOtp = '123456';
        const inputs = await page.$$('input[type="tel"]');
        if (inputs.length >= 6) {
            for (let i = 0; i < 6; i++) {
                await inputs[i].fill(demoOtp[i]);
                await page.waitForTimeout(100);
            }
        } else {
            console.log('Could not find OTP inputs');
        }

        console.log('Waiting for login transition...');
        await page.waitForTimeout(4000);
        console.log('Current URL after wait:', page.url());

        await browser.close();
    } catch (err) {
        console.error('SCRIPT ERR:', err);
    }
})();
