const Main = imports.ui.main;
const Mainloop = imports.mainloop;
const Me = imports.misc.extensionUtils.getCurrentExtension();

let originalClockFormat;
let timer;

// ----- Jalali conversion functions -----
function toJalaali(gy, gm, gd) {
    let g_d_m = [0,31,59,90,120,151,181,212,243,273,304,334];
    let gy2 = (gm > 2) ? (gy + 1) : gy;
    let days = 355666 + (365 * gy) + Math.floor((gy2 + 3)/4) - Math.floor((gy2 + 99)/100) + Math.floor((gy2 + 399)/400) + gd + g_d_m[gm-1];
    let jy = -1595 + (33 * Math.floor(days/12053));
    days %= 12053;
    jy += 4 * Math.floor(days/1461);
    days %= 1461;
    if (days > 365) {
        jy += Math.floor((days-1)/365);
        days = (days-1) % 365;
    }
    let jm, jd;
    if (days < 186) {
        jm = 1 + Math.floor(days/31);
        jd = 1 + (days % 31);
    } else {
        jm = 7 + Math.floor((days-186)/30);
        jd = 1 + ((days-186) % 30);
    }
    return [jy, jm, jd];
}

function getJalaliDate() {
    let now = new Date();
    let gy = now.getFullYear();
    let gm = now.getMonth() + 1; // JS months start at 0
    let gd = now.getDate();

    let [jy, jm, jd] = toJalaali(gy, gm, gd);
    
    // format as yyyy/mm/dd
    return `${jy}/${jm.toString().padStart(2,'0')}/${jd.toString().padStart(2,'0')}`;
}

// ----- GNOME Shell integration -----
function init() {
    // nothing needed here
}

function enable() {
    // save original clock text
    originalClockFormat = Main.panel.statusArea.dateMenu._clockDisplay.get_text();

    // update immediately
    Main.panel.statusArea.dateMenu._clockDisplay.set_text(getJalaliDate());

    // update every minute
    timer = Mainloop.timeout_add_seconds(60, () => {
        Main.panel.statusArea.dateMenu._clockDisplay.set_text(getJalaliDate());
        return true; // repeat
    });
}

function disable() {
    if (timer) {
        Mainloop.source_remove(timer);
        timer = null;
    }
    if (originalClockFormat) {
        Main.panel.statusArea.dateMenu._clockDisplay.set_text(originalClockFormat);
    }
}
