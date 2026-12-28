import { readFileSync } from 'node:fs';
import path from 'node:path';

jest.mock('webextension-polyfill', () => ({
  __esModule: true,
  default: {
    storage: { local: { get: jest.fn().mockResolvedValue({}) } },
  },
}));

describe('popup date pickers', () => {
  // jsdom doesn't implement scrollIntoView, so we have to supply our own
  const scrollIntoView = jest.fn();

  beforeAll(async () => {
    const html = readFileSync(path.resolve('static/popup.html'), 'utf8');
    document.body.innerHTML = new DOMParser().parseFromString(
      html,
      'text/html',
    ).body.innerHTML;
    Element.prototype.scrollIntoView = scrollIntoView;
    await import('../src/popup/index');
  });

  beforeEach(() => scrollIntoView.mockClear());

  it.each([
    ['publish-date-picker', 'publish-date-calendar'],
    ['finished-date-picker', 'finished-date-calendar'],
  ])('scrolls to the calendar only when %s opens it', (toggleId, calendarId) => {
    const toggle = document.getElementById(toggleId) as HTMLButtonElement;
    const calendar = document.getElementById(calendarId) as HTMLElement;

    toggle.click();
    expect(calendar.classList.contains('hidden')).toBe(false);
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(scrollIntoView.mock.contexts[0]).toBe(calendar);

    toggle.click();
    expect(calendar.classList.contains('hidden')).toBe(true);
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });
});
