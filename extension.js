/* extension.js
 *
 * Jalali Date Clock Extension (non-datepicker)
 * GNOME Shell 44+
 */

import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import GLib from 'gi://GLib';

// Timer ID
let timerId = null;
let originalClockText = null;

// ----- Jalali conversion -----
function toJalaali(gy, gm, gd) {
    const g_d_m = [0,31,59,90,120,151,181,212,243,273,304,334];
    const gy2 = (gm > 2) ? (gy + 1) : gy;
    let days = 355666 + (365 * gy) + Math.floor((gy2 + 3) / 4)
              - Math.floor((gy2 + 99) / 100) + Math.floor((gy2 + 399) / 400)
              + gd + g_d_m[gm - 1];

    let jy = -1595 + (33 * Math.floor(days / 12053));
    days %= 12053;
    jy += 4 * Math.floor(days / 1461);
    days %= 1461;

    if (days > 365) {
        jy += Math.floor((days - 1) / 365);
        days = (days - 1) % 365;
    }

    let jm, jd;
    if (days < 186) {
        jm = 1 + Math.floor(days / 31);
        jd = 1 + (days % 31);
    } else {
        jm = 7 + Math.floor((days - 186) / 30);
        jd = 1 + ((days - 186) % 30);
    }

    return [jy, jm, jd];
}

function getJalaliDate() {
    const now = new Date();
    const [jy, jm, jd] = toJalaali(
        now.getFullYear(),
        now.getMonth() + 1,
        now.getDate()
    );

    return `${jy}/${String(jm).padStart(2, '0')}/${String(jd).padStart(2, '0')}`;
}

// ----- Extension API -----

export function init() {
    // no initialization needed
}

export function enable() {
    const clock = Main.panel.statusArea.dateMenu._clockDisplay;

    originalClockText = clock.get_text();
    clock.set_text(getJalaliDate());

    // Update every 60 seconds
    timerId = GLib.timeout_add_seconds(
        GLib.PRIORITY_DEFAULT,
        60,
        () => {
            clock.set_text(getJalaliDate());
            return GLib.SOURCE_CONTINUE;
        }
    );
}

export function disable() {
    const clock = Main.panel.statusArea.dateMenu._clockDisplay;

    if (timerId) {
        GLib.source_remove(timerId);
        timerId = null;
    }

    if (originalClockText !== null) {
        clock.set_text(originalClockText);
        originalClockText = null;
    }
}
