import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// The key copy of each page, in the words of the app (sudo-hire). The site
// must use the names, labels and defaults of the app, as they are in the app.
const dist = 'dist';

function textOf(path: string): string {
  const file = join(dist, path, 'index.html');
  if (!existsSync(file)) return '';
  return readFileSync(file, 'utf8')
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ');
}

function headingsOf(path: string, level: number): string[] {
  const file = join(dist, path, 'index.html');
  if (!existsSync(file)) return [];
  const html = readFileSync(file, 'utf8');
  return [...html.matchAll(new RegExp(`<h${level}\\b[^>]*>([\\s\\S]*?)</h${level}>`, 'g'))].map(([, inner]) =>
    inner.replace(/<[^>]+>/g, '').trim(),
  );
}

describe('/', () => {
  const text = textOf('/');

  it('says what the app does and offers the download', () => {
    expect(text).toContain('menu bar app');
    expect(text).toContain('Download for Mac');
  });

  it('shows the screenshot of the menu bar list in each theme', () => {
    const html = readFileSync(join(dist, 'index.html'), 'utf8');
    for (const theme of ['light', 'dark']) {
      expect(html).toMatch(new RegExp(`<img[^>]+src="/home-${theme}\\.webp"[^>]+alt="[^"]+"`));
    }
    expect(text).not.toContain('comes from the release build');
  });
});

describe('/install/', () => {
  const text = textOf('install');

  it('gives the system requirements of the release', () => {
    expect(text).toContain('Apple silicon');
    expect(text).toContain('arm64');
    expect(text).toContain('macOS 12 Monterey or later');
    expect(text).toContain('About This Mac');
    expect(text).not.toContain('x64');
  });

  it('follows the four steps of the first run', () => {
    for (const words of ['Jobs you can take, from where you live', 'Where do you work from?', 'What do you look for?', 'First scan']) {
      expect(text).toContain(words);
    }
    for (const button of ['Start', 'Next', 'Run first scan', 'Open the list']) {
      expect(text).toContain(`“${button}”`);
    }
  });

  it('says that Enter adds a keyword and that keywords match titles and tags', () => {
    expect(text).toContain('Press Enter after each one.');
    expect(text).toContain('Keywords match job titles and tags.');
    expect(text).not.toContain('Return');
  });

  it('gives the Notifications part of the first scan in the words of the app', () => {
    for (const words of [
      'Notifications',
      '“Send a test notification”',
      'Sudo Hire sends one summary when new jobs match. macOS asks once if Sudo Hire can send notifications: choose Allow.',
      'Notifications work. Sudo Hire sends one summary when new jobs match.',
      'Sent. If no notification shows, open System Settings, Notifications, Sudo Hire, and allow notifications.',
      'Sudo Hire could not send it. Open System Settings, Notifications, Sudo Hire, and allow notifications.',
    ]) {
      expect(text).toContain(words);
    }
  });
});

describe('/how-it-works/', () => {
  const text = textOf('how-it-works');

  it('gives the scan interval and the three tabs', () => {
    expect(text).toContain('every 5 minutes');
    for (const tab of ['New', 'Saved', 'Applied']) expect(text).toContain(`“${tab}”`);
  });

  it('names the three stamps in the words of the app', () => {
    expect(text).toMatch(/Admitted/);
    expect(text).toMatch(/Not stated/);
    expect(text).toMatch(/Not.{0,20}Admitted/);
  });

  it('gives the line that says where a keyword matched, in the words of the app', () => {
    for (const line of ['Matched "laravel" in the title', 'Matched "php" in the tags from Remotive', 'Matched "php" in the description']) {
      expect(text).toContain(line);
    }
  });

  it('gives the notification in the words of the app', () => {
    expect(text).toContain('6 new jobs: 4 Laravel, 2 PHP');
  });

  it('gives the update notification of macOS and the wait before the next start', () => {
    expect(text).toContain('A new update is ready to install');
    expect(text).toContain('wait a few seconds');
  });
});

describe('/settings/', () => {
  const panes = ['Where you work', 'Jobs', 'Pay', 'Notifications', 'Sources', 'Companies', 'Privacy', 'Troubleshooting'];

  it('has one section for each pane, in the order of the app', () => {
    expect(headingsOf('settings', 2)).toEqual(panes);
  });

  it('uses the labels of the app', () => {
    const text = textOf('settings');
    for (const label of ['Country', 'Timezone', 'Work mode', 'Location not stated', 'Time difference', 'Include', 'Exclude', 'Posted within', 'Hide companies', 'Show amounts in', 'Minimum per year', 'Payments per year', 'Minimum per day', 'Salary not stated', 'Notify at most every', 'Open log folder', 'Copy diagnostic report', 'Report a problem']) {
      expect(text).toContain(label);
    }
  });

  it('says how a company gets its name', () => {
    expect(textOf('settings')).toContain('jimdo.com shows as “Jimdo”');
  });

  it('says that Enter adds a keyword, as the hints of the app do', () => {
    const text = textOf('settings');
    expect(text).toContain('Type a keyword and press Enter.');
    expect(text).toContain('Press Enter after each keyword.');
    expect(text).not.toContain('Return');
  });

  it('lists what the diagnostic report has, as the app does', () => {
    expect(textOf('settings')).toContain('the app version, the macOS version, the PHP version and the status of each source');
  });
});

describe('/sources/', () => {
  const text = textOf('sources');
  const boards = ['Jobicy', 'Remotive', 'Himalayas', 'We Work Remotely'];

  it('names each job board with its attribution', () => {
    for (const board of boards) expect(text).toContain(`via ${board}`);
    expect(text).toContain('four public job boards');
  });

  it('says that LaraJobs is paused, as the app does since v1.1.1', () => {
    expect(text).not.toContain('via LaraJobs');
    expect(text).toContain('LaraJobs is paused while its new terms are checked.');
  });

  it('names each career page provider', () => {
    for (const provider of ['Greenhouse', 'Lever', 'Ashby', 'Personio', 'Workable']) expect(text).toContain(provider);
    expect(text).toContain('via Acme careers');
  });

  it('says that Lever covers the EU instance', () => {
    expect(text).toContain('EU instance of Lever. Choose Lever for them too.');
  });
});

describe('/privacy/', () => {
  const text = textOf('privacy');

  it('tells the site apart from the app', () => {
    expect(text).toContain('Google Analytics');
    expect(text).toContain('No account, no telemetry');
    expect(text).toContain('PRIVACY.md');
  });
});

describe('/help/', () => {
  const text = textOf('help');

  it('has the questions of the Troubleshooting pane', () => {
    for (const question of ['No new jobs for days', 'A source shows "Certificate error"', 'No notifications', '"Stopped in the background"']) {
      expect(text).toContain(question);
    }
  });

  it('says how to report a problem', () => {
    expect(text).toContain('Copy diagnostic report');
    expect(text).toContain('Report a problem');
  });

  it('lists what the diagnostic report has, as the app does', () => {
    expect(text).toContain('the app version, the macOS version, the PHP version and the status of each source');
    expect(text).toContain('Sudo Hire 1.1.1');
  });

  it('records the release that it was checked against', () => {
    expect(readFileSync(join(dist, 'help', 'index.html'), 'utf8')).toContain('Checked against sudo-hire v1.1.1.');
  });

  it('says where to see why a job matched a keyword', () => {
    expect(text).toContain('Matched "php" in the tags from Remotive');
  });
});

describe('/roadmap/', () => {
  const text = textOf('roadmap');

  it('lists the planned changes of the app, with no date', () => {
    expect(text).toContain('Nothing here has a date.');
    expect(text).toContain('About');
    expect(text).toContain('Sudo Hire 1.1.0 is ready. It installs when you quit Sudo Hire.');
    expect(text).toContain('SmartRecruiters and BambooHR');
    expect(text).toContain('Next read at 23:55');
    expect(text).toContain('LaraJobs again, if its terms allow it');
    expect(text).toContain('A company name in the link cannot end with a dot');
    expect(text).toContain('23 Nov 17:10');
  });

  it('starts after the last release and says what it already shows for a tag match', () => {
    expect(text).toContain('planned for Sudo Hire after v1.1.1');
    expect(text).toContain('Since v1.0.2, the list row says where the keyword matched');
  });

  it('records the roadmap that it was checked against', () => {
    expect(readFileSync(join(dist, 'roadmap', 'index.html'), 'utf8')).toContain('Checked against sudo-hire main at dc80b06.');
  });

  it('is in its own group of the navigation', () => {
    expect(readFileSync(join(dist, 'index.html'), 'utf8')).toMatch(/<a [^>]*href="\/roadmap\/"[^>]*>What’s next<\/a>/);
  });
});

describe('/contributors/', () => {
  const text = textOf('contributors');

  it('names each contributor with a section', () => {
    expect(headingsOf('contributors', 2)).toEqual(expect.arrayContaining(['Alberto Arena', 'Daniele Barbaro']));
  });

  it('credits the Workable reader', () => {
    expect(text).toContain('He wrote the Workable reader.');
    expect(text).toContain('His work is in Sudo Hire since v1.1.0');
  });

  it('links to CONTRIBUTING.md in sudo-hire', () => {
    expect(readFileSync(join(dist, 'contributors', 'index.html'), 'utf8')).toContain('https://github.com/albertoarena/sudo-hire/blob/main/CONTRIBUTING.md');
  });

  it('is in its own group of the navigation', () => {
    expect(readFileSync(join(dist, 'index.html'), 'utf8')).toMatch(/<a [^>]*href="\/contributors\/"[^>]*>Who made it<\/a>/);
  });
});
