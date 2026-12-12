const STORAGE_KEY = 'videoPlayerData';
const APP_VERSION = 'v26';
const EMOJIS = ['🎵', '🚂', '🦕', '🐶', '🚙', '🎨', '⚽', '🧸', '🌟', '🏰', '🍎', '🐳', '🚜', '🦄', '📚', '🦉'];
const COLORS = ['#5f27cd', '#ee5253', '#ff9f43', '#10ac84', '#48dbfb', '#f368e9', '#54a0ff', '#feca57'];
const DEFAULT_PIN = '1234';
const MEDIA_TYPES = [
    { type: 'audio', emoji: '🎧', name: 'Hörspiele' },
    { type: 'video', emoji: '📺', name: 'Videos' }
];

let data = loadData();
let currentCategoryId = null;
let currentCategory = null;
let currentMediaType = null;
let selectedCatType = 'video';
let selectedEmoji = EMOJIS[0];
let pinEntry = '';
let pinAttempts = 0;
let pinLockedUntil = 0;
let isPlaying = false;
let playButtonTimeout = null;
let lastPlayerInfo = null;
let progressInterval = null;
let playRetryTimer = null;

function loadData() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && Array.isArray(parsed.categories)) {
                parsed.categories.forEach((cat) => {
                    if (cat.type !== 'audio') cat.type = 'video';
                });
                missingDefaultCategories(parsed).forEach((def) => parsed.categories.push(def));
                return parsed;
            }
        }
    } catch (e) {
        console.log('Daten konnten nicht geladen werden:', e);
    }
    return {
        pin: DEFAULT_PIN,
        categories: defaultCategories()
    };
}

function missingDefaultCategories(data) {
    return defaultCategories().filter((def) => !data.categories.some((cat) => cat.id === def.id));
}

function defaultCategories() {
    return [
            {
                id: 'c-ayuma-1',
                name: 'Ayuma',
                emoji: '🦄',
                type: 'video',
                image: 'Ayuma.jpeg',
                videos: [
                    { id: 'v-ayuma-1', videoId: 'poNoHDlLT8I', title: 'Folge 1 – Willkommen in Ayuma' },
                    { id: 'v-ayuma-2', videoId: '7D3gHK6SbEw', title: 'Folge 2 – Eine Falle für Noxana' },
                    { id: 'v-ayuma-3', videoId: '8E1Q1sD9FMc', title: 'Folge 3 – Der Baum der Weisheit' },
                    { id: 'v-ayuma-4', videoId: 'HcBF1fVVSUo', title: 'Folge 4 – Leavis großes Abenteuer' },
                    { id: 'v-ayuma-5', videoId: 'hfONnXjKMSc', title: 'Folge 5 – Was wird aus Hildi?' },
                    { id: 'v-ayuma-6', videoId: 'whwSvwjHCGA', title: 'Folge 6 – Die Bats sind zurück' },
                    { id: 'v-ayuma-7', videoId: 'EYsgUCVUuAk', title: 'Folge 7 – Die Frühlingszeremonie' },
                    { id: 'v-ayuma-8', videoId: 'BBZAgcCyYck', title: 'Folge 8 – Das Geheimnis der Bat Fairies' },
                    { id: 'v-ayuma-9', videoId: 'ODl-ngJ6z2E', title: 'Folge 9 – Glaub an dich' },
                    { id: 'v-ayuma-10', videoId: 'ZTDh1fCO8M4', title: 'Folge 10 – Die Schlacht gegen die Bat Fairies' },
                    { id: 'v-ayuma-11', videoId: 'gTJ8c7LVXVo', title: 'Folge 11 – Rettet Ayuma' },
                    { id: 'v-ayuma-12', videoId: 'K--vliRQdSA', title: 'Special – Der geheime Plan der Bat Fairies' }
                ]
            },
            {
                id: 'c-spidey-1',
                name: 'Spidey',
                emoji: '🕷️',
                type: 'video',
                image: 'Spidey.png',
                videos: [
                    { id: 'v-spidey-1', videoId: 'HQESgcIFjDI', title: 'Folge 1 – Das Spidey-Team' },
                    { id: 'v-spidey-2', videoId: '35lDrXoqPEc', title: 'Folge 2 – Eine Lektion in Geduld' },
                    { id: 'v-spidey-3', videoId: '3uwJ_xTr-kY', title: 'Folge 3 – Superhelden-Schluckauf' },
                    { id: 'v-spidey-4', videoId: 'tcLo9intu0k', title: 'Folge 4 – Eins nach dem anderen' },
                    { id: 'v-spidey-5', videoId: 'QRg_MT8wXXM', title: 'Folge 6 – Kob-zilla' },
                    { id: 'v-spidey-6', videoId: 'tYPLkgZH5n0', title: 'Folge 7 – Schnelle Spidey-Lieferung' },
                    { id: 'v-spidey-7', videoId: '-tIR-BYGqyY', title: 'Folge 8 – Die Kicher-Attacke' },
                    { id: 'v-spidey-8', videoId: 'Z0KkIDTmFV4', title: 'Folge 9 – Fehler im System' },
                    { id: 'v-spidey-9', videoId: 'aQdfkDZ26w8', title: 'Folge 10 – Teste deine Superkraft' },
                    { id: 'v-spidey-10', videoId: 'xF1_POBUrEQ', title: 'Folge 11 – Eine volle Ladung Electro' },
                    { id: 'v-spidey-11', videoId: 'GbIM6KJkXjc', title: 'Folge 12 – Black Cat im Anflug' },
                    { id: 'v-spidey-12', videoId: 'noAIdDEY5ec', title: 'Folge 14 – Doc Ock sagt' },
                    { id: 'v-spidey-13', videoId: 'jjV12q1Q4sA', title: 'Folge 18 – Die große, grüne Diebestour' },
                    { id: 'v-spidey-14', videoId: 'J3CM7xVbsKw', title: 'Folge 21 – Licht aus' },
                    { id: 'v-spidey-15', videoId: 'jkjmyfd-bBI', title: 'Folge 22 – Der Strand ist für alle da' },
                    { id: 'v-spidey-16', videoId: '-ZNzRhyC74o', title: 'Folge 24 – Der Stromhandschuh' },
                    { id: 'v-spidey-17', videoId: '_O1uqywfRCA', title: 'Folge 26 – Nur Geduld' },
                    { id: 'v-spidey-18', videoId: 'Mpksrkuuffw', title: 'Folge 27 – Baby-Hulk' },
                    { id: 'v-spidey-19', videoId: '5hFXLcwyTJU', title: 'Folge 30 – Der Diamant in der Wand' },
                    { id: 'v-spidey-20', videoId: '2VxyOeMX8Vs', title: 'Folge 31 – Das Sandlabyrinth' },
                    { id: 'v-spidey-21', videoId: 'FYaEGde4muc', title: 'Folge 32 – Zu viel Spaß' },
                    { id: 'v-spidey-22', videoId: 'vLx0Buoxyfs', title: 'Folge 36 – Die Glibberfabrik' },
                    { id: 'v-spidey-23', videoId: 'C1GK10u1i8o', title: 'Folge 38 – Der T-Rex 3000' },
                    { id: 'v-spidey-24', videoId: 'v8VDM5R5jTA', title: 'Folge 43 – In der freundlichen Nachbarschaft' },
                    { id: 'v-spidey-25', videoId: 'vSkcwR3B_NI', title: 'Folge 45 – Doc Ocks Gehorch-Strahler' },
                    { id: 'v-spidey-26', videoId: 'yi3hPoZdqxo', title: 'Folge 46 – Der Lemur ist los' },
                    { id: 'v-spidey-27', videoId: 'KlCAUYeLCIk', title: 'Folge 47 – Lauf, Apfelbaum, lauf' },
                    { id: 'v-spidey-28', videoId: 'YOsXQS9MxOA', title: 'Folge 48 – Gestrandet im All' },
                    { id: 'v-spidey-29', videoId: 'UDI_ZVPjy6s', title: 'Folge 49 – Der Schatz der Antarktis' },
                    { id: 'v-spidey-30', videoId: 'f8q29i67du0', title: 'Folge 50 – Schneeball, Schneeball, fa lalala laa' },
                    { id: 'v-spidey-31', videoId: 'V4DAApMeMdo', title: 'Folge 51 – Ihr seht mich, ihr seht mich nicht' },
                    { id: 'v-spidey-32', videoId: 'nbXKZIJyqP0', title: 'Folge 52 – Gestatten, Squirrel Girl' },
                    { id: 'v-spidey-33', videoId: 'fp-EC-iw22A', title: 'Folge 53 – Der Schatz von Billie, der Piratin' },
                    { id: 'v-spidey-34', videoId: '9Tmsq0nlzrA', title: 'Folge 54 – Kobis Stinkmülltag' },
                    { id: 'v-spidey-35', videoId: 'qutvue6YZTY', title: 'König Echse' },
                    { id: 'v-spidey-36', videoId: 'fcG4pS3Mh1s', title: 'Wasserschlacht im Park' },
                    { id: 'v-spidey-37', videoId: 'ialhmZaSKWs', title: 'Space Mission' },
                    { id: 'v-spidey-38', videoId: 'GG575W4UOFM', title: 'Oma Gloria auf Rettungsmission' },
                    { id: 'v-spidey-39', videoId: 'hY8QbbF0mY8', title: 'Camping-Chaos' },
                    { id: 'v-spidey-40', videoId: 'a-1wUDtNMDA', title: 'Die Reise zur Spinnen-Insel' },
                    { id: 'v-spidey-41', videoId: 'cXLnVGwR7WU', title: 'Die Bots gegen Doc Ock' },
                    { id: 'v-spidey-42', videoId: 'KHf6Lg9_9uo', title: 'Die Wakanda-Super-Batterie' },
                    { id: 'v-spidey-43', videoId: 'JRe4hdwY_54', title: 'Special – Spidey und Iron Man: Avengers, sammeln!' }
                ]
            },
            {
                id: 'c-perchten-1',
                name: 'Perchten',
                emoji: '👹',
                type: 'video',
                image: 'Perchten.jpeg',
                videos: []
            },
            {
                id: 'c-singfinger-1',
                name: 'Singfinger',
                emoji: '🎶',
                type: 'video',
                image: 'Singfingers.png',
                videos: [
                    { id: 'v-singfinger-1', videoId: 'iy6apKOgv7o', title: 'Es war eine Mutter' },
                    { id: 'v-singfinger-2', videoId: 'uuFKn7SN75w', title: 'Backe, backe Kuchen' },
                    { id: 'v-singfinger-3', videoId: '0ggQqpulFZA', title: 'Zum Geburtstag viel Glück! (Happy Birthday!)' },
                    { id: 'v-singfinger-4', videoId: 'lmIHDyQOASU', title: 'Summ Summ Summ' },
                    { id: 'v-singfinger-5', videoId: 'DNknMeDBeAQ', title: 'Was müssen das für Bäume sein?' },
                    { id: 'v-singfinger-6', videoId: 'zgNeaC6rp9Y', title: 'Ich geh mit meiner Laterne' },
                    { id: 'v-singfinger-7', videoId: 'ld_qGIx4zDI', title: 'Der Mond ist aufgegangen' },
                    { id: 'v-singfinger-8', videoId: 'yeFoF8gByFU', title: 'Ein Männlein steht im Walde' },
                    { id: 'v-singfinger-9', videoId: 'f8RMUnMQZBY', title: 'Ich bin ein Musikante' },
                    { id: 'v-singfinger-10', videoId: 'rwRaFSsBctk', title: 'Laurentia' },
                    { id: 'v-singfinger-11', videoId: 'ztFNQIljRVU', title: 'Dann bist es du' },
                    { id: 'v-singfinger-12', videoId: 'nkvUEDeIslc', title: 'Lieber kleiner Löwenzahn' },
                    { id: 'v-singfinger-13', videoId: 'BflWl5XBYKk', title: 'O Tannenbaum' },
                    { id: 'v-singfinger-14', videoId: '9yZk5hWR6kY', title: 'Kling Glöckchen' },
                    { id: 'v-singfinger-15', videoId: 'rhdcLDkVJek', title: 'Morgen, Kinder, wird´s was geben' },
                    { id: 'v-singfinger-16', videoId: 't8E_V4JznKo', title: 'Leise rieselt der Schnee' },
                    { id: 'v-singfinger-17', videoId: 'vbEZ01qBq0o', title: 'Lasst uns froh und munter sein' },
                    { id: 'v-singfinger-18', videoId: 'CK0W44HU0Mk', title: 'Grün, grün, grün sind alle meine Kleider' },
                    { id: 'v-singfinger-19', videoId: 'MbxqPMOlYpA', title: 'Schlaf, Kindlein, schlaf' },
                    { id: 'v-singfinger-20', videoId: 'X559h9pPmbM', title: 'Zeigt her eure Füße' },
                    { id: 'v-singfinger-21', videoId: 'Oq-Dvs8DpcI', title: 'Morgens früh um sechs' },
                    { id: 'v-singfinger-22', videoId: 'nt3364UDg7U', title: 'Wer will fleißige Handwerker sehn' },
                    { id: 'v-singfinger-23', videoId: '2N-p3rN5inA', title: 'Das ABC Lied' },
                    { id: 'v-singfinger-24', videoId: '78MMOfuzMQ8', title: 'Alle meine Entchen' },
                    { id: 'v-singfinger-25', videoId: 'LjYU0Sr6Xfo', title: 'Jeck Yeah! in DGS für die Sendung mit der Maus' }
                ]
            },
            {
                id: 'c-conni-video-1',
                name: 'Conni',
                emoji: '👧',
                type: 'video',
                image: 'Conni.jpeg',
                videos: [
                    { id: 'v-conniv-1', videoId: 'eR48G9S8jro', title: 'Folge 1 – Conni zieht um' },
                    { id: 'v-conniv-2', videoId: 'P-ci33MMQdg', title: 'Folge 2 – Conni bekommt eine Katze' },
                    { id: 'v-conniv-3', videoId: '7jHAT7VzYNE', title: 'Folge 3 – Conni lernt Rad fahren' },
                    { id: 'v-conniv-4', videoId: 'azErNEhL1PE', title: 'Folge 4 – Conni geht zelten' },
                    { id: 'v-conniv-5', videoId: '2ldjULAO_sM', title: 'Folge 5 – Conni lernt backen' },
                    { id: 'v-conniv-6', videoId: '68XQH4ANJbs', title: 'Folge 6 – Conni schläft im Kindergarten' },
                    { id: 'v-conniv-7', videoId: 'foKCkwl6x0I', title: 'Folge 7 – Conni macht das Seepferdchen' },
                    { id: 'v-conniv-8', videoId: 'YdRsCyxcRp0', title: 'Folge 8 – Connis erster Flug' },
                    { id: 'v-conniv-9', videoId: 'X_gz-2asZpg', title: 'Folge 9 – Conni auf dem Bauernhof' },
                    { id: 'v-conniv-10', videoId: 'cvVstBqyBZA', title: 'Folge 10 – Conni tanzt' },
                    { id: 'v-conniv-11', videoId: 'jlm1vTE13mU', title: 'Folge 11 – Conni hat Geburtstag' },
                    { id: 'v-conniv-12', videoId: '1bamcmQbIyM', title: 'Folge 12 – Conni lernt die Uhrzeit' },
                    { id: 'v-conniv-13', videoId: '5tq8ZI4b6ZM', title: 'Folge 13 – Conni geht zum Zahnarzt' },
                    { id: 'v-conniv-14', videoId: 'fnqLIUl0iwU', title: 'Folge 14 – Conni geht in den Zoo' },
                    { id: 'v-conniv-15', videoId: '7RXCPC7Tp2c', title: 'Folge 15 – Conni und der Osterhase' },
                    { id: 'v-conniv-16', videoId: '5sEKdCsXeVk', title: 'Folge 16 – Conni und der Laternenumzug' },
                    { id: 'v-conniv-17', videoId: 'tIbCKHR9S-g', title: 'Folge 17 – Conni lernt reiten' },
                    { id: 'v-conniv-18', videoId: '_d6w4Ep87fg', title: 'Folge 18 – Conni backt Pizza' },
                    { id: 'v-conniv-19', videoId: 'c7_vxkN-ujg', title: 'Folge 19 – Conni macht Musik' },
                    { id: 'v-conniv-20', videoId: 'TPqnWlJhTGY', title: 'Folge 20 – Conni fährt Ski' },
                    { id: 'v-conniv-21', videoId: 'woP0b0i9b9o', title: 'Folge 21 – Conni am Strand' },
                    { id: 'v-conniv-22', videoId: 'iTdECc8pr8U', title: 'Folge 22 – Conni spielt Fußball' },
                    { id: 'v-conniv-23', videoId: 'vFxaOi8HUfA', title: 'Folge 23 – Conni in den Bergen' },
                    { id: 'v-conniv-24', videoId: 'FqvdYf5Yeew', title: 'Folge 24 – Conni geht verloren' },
                    { id: 'v-conniv-25', videoId: '7DOmcrAdGhw', title: 'Folge 25 – Conni entdeckt die Bücher' },
                    { id: 'v-conniv-26', videoId: 'smAnk6Fg2kU', title: 'Folge 26 – Conni geht zum Kinderarzt' },
                    { id: 'v-conniv-27', videoId: 'GEYhWlp47Gg', title: 'Folge 27 – Conni sucht Kater Mau' },
                    { id: 'v-conniv-28', videoId: 's8N6MzH8Y1Y', title: 'Folge 28 – Conni auf der Burg' },
                    { id: 'v-conniv-29', videoId: 'il8GtxseGCE', title: 'Folge 29 – Conni auf Waldsafari' },
                    { id: 'v-conniv-30', videoId: 'peBLPdO2Qs4', title: 'Folge 30 – Conni lässt Drachen steigen' },
                    { id: 'v-conniv-31', videoId: 'hS7cIUfK4ik', title: 'Folge 31 – Conni übernachtet bei Julia' },
                    { id: 'v-conniv-32', videoId: 'NC4uzRGKI3s', title: 'Folge 32 – Conni beim Frisör' },
                    { id: 'v-conniv-33', videoId: '-rFfm-9ejG8', title: 'Folge 33 – Conni und der große Schnee' },
                    { id: 'v-conniv-34', videoId: 'ZLSRCUpMCQg', title: 'Folge 34 – Conni und das Froschkonzert' },
                    { id: 'v-conniv-35', videoId: 'SpM8pybBqyU', title: 'Folge 35 – Conni geht nicht mit Fremden mit' },
                    { id: 'v-conniv-36', videoId: 'SiDgZHEzHgA', title: 'Folge 36 – Conni und der Babysitter' },
                    { id: 'v-conniv-37', videoId: 'i13d7OEUGZ4', title: 'Folge 37 – Conni feiert Fasching' },
                    { id: 'v-conniv-38', videoId: 'VFt9A_N_GNw', title: 'Folge 38 – Conni macht Flohmarkt' },
                    { id: 'v-conniv-39', videoId: 'wrDlhPWLlkU', title: 'Folge 39 – Conni auf der Baustelle' },
                    { id: 'v-conniv-40', videoId: 'AI3H78anb5U', title: 'Folge 40 – Conni fährt Schlittschuh' },
                    { id: 'v-conniv-41', videoId: 'PsN4gauYGao', title: 'Folge 41 – Conni im Advent' },
                    { id: 'v-conniv-42', videoId: 'FKU2iwp993A', title: 'Folge 42 – Conni hilft Papa im Garten' },
                    { id: 'v-conniv-43', videoId: 'JT46WvwE6U8', title: 'Folge 43 – Conni wird Clown' },
                    { id: 'v-conniv-44', videoId: 'hWJLJ8PUy6Y', title: 'Folge 44 – Conni im Straßenverkehr' },
                    { id: 'v-conniv-45', videoId: '71dM_fD14W4', title: 'Folge 45 – Conni turnt' },
                    { id: 'v-conniv-46', videoId: 'h8wA7NnAZ1Q', title: 'Folge 46 – Conni fährt Bahn' },
                    { id: 'v-conniv-47', videoId: 'n7_MG2PkVP0', title: 'Folge 47 – Conni kann nicht einschlafen' },
                    { id: 'v-conniv-48', videoId: 'vsCBZ-eQBDU', title: 'Folge 48 – Conni und der fiese Schnupfen' },
                    { id: 'v-conniv-49', videoId: 'pKUNrCN_pXs', title: 'Folge 49 – Conni und der Dreck weg Tag' },
                    { id: 'v-conniv-50', videoId: 'SxA65QRCkkQ', title: 'Folge 50 – Conni spielt Theater' },
                    { id: 'v-conniv-51', videoId: 'NzFZmYsTAm0', title: 'Folge 51 – Conni und der Hundebesuch' },
                    { id: 'v-conniv-52', videoId: 'dt51WaQt10k', title: 'Folge 52 – Conni hat Läuse' }
                ]
            },
            {
                id: 'c-conni-1',
                name: 'Conni',
                emoji: '👧',
                type: 'audio',
                image: 'Conni.jpeg',
                videos: [
                    { id: 'v-conni-1', videoId: 'Z41ErxW5l2Q', title: 'Folge 1 – Conni lernt Radfahren' },
                    { id: 'v-conni-2', videoId: 'y5BpWydFFz4', title: 'Folge 2 – Conni auf dem Bauernhof' },
                    { id: 'v-conni-3', videoId: 'FUX3m8dIJow', title: 'Folge 3 – Conni lernt die Uhrzeit' },
                    { id: 'v-conni-4', videoId: 'nsDnsoTPpYo', title: 'Folge 4 – Conni hat Geburtstag' },
                    { id: 'v-conni-5', videoId: 'DU5GQcyEjdk', title: 'Folge 7 – Conni sucht Kater Mau' },
                    { id: 'v-conni-6', videoId: 'hS7cIUfK4ik', title: 'Folge 31 – Conni übernachtet bei Julia' },
                    { id: 'v-conni-7', videoId: 'ZLSRCUpMCQg', title: 'Folge 34 – Conni und das Froschkonzert' },
                    { id: 'v-conni-8', videoId: 'n7_MG2PkVP0', title: 'Folge 47 – Conni kann nicht einschlafen' }
                ]
            }
        ];
}

function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function uid(prefix) {
    return prefix + Date.now() + Math.floor(Math.random() * 1000);
}

function init() {
    initBackground();
    initGlobalEvents();
    selectMediaType('video');
    showToast('App-Version ' + APP_VERSION);
    if (data.pin === DEFAULT_PIN) {
        showToast('Elternbereich: Standard-PIN ist 1234 – bitte ändern!');
    }
}

function initBackground() {
    const canvas = document.getElementById('background');
    const ctx = canvas.getContext('2d');

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        draw();
    }

    function draw() {
        const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        gradient.addColorStop(0, '#ff6b6b');
        gradient.addColorStop(0.25, '#feca57');
        gradient.addColorStop(0.5, '#48dbfb');
        gradient.addColorStop(0.75, '#ff9ff3');
        gradient.addColorStop(1, '#5f27cd');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    resize();
    window.addEventListener('resize', resize);
}

function initGlobalEvents() {
    document.getElementById('back-btn').addEventListener('click', handleBack);
    document.querySelectorAll('.nav-item').forEach((btn) => {
        btn.addEventListener('click', () => {
            if (btn.dataset.nav === 'settings') {
                openPinModal();
            } else {
                selectMediaType(btn.dataset.nav);
            }
        });
    });
    document.getElementById('close-player').addEventListener('click', closeVideo);
    document.getElementById('toggle-play').addEventListener('click', togglePlay);
    document.getElementById('pin-cancel').addEventListener('click', closePinModal);
    document.getElementById('parent-close').addEventListener('click', closeParentModal);
    document.getElementById('add-category').addEventListener('click', addCategory);
    document.getElementById('add-video').addEventListener('click', addVideo);
    document.getElementById('save-pin').addEventListener('click', changePin);
    document.getElementById('new-video-url').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') addVideo();
    });

    document.querySelectorAll('.type-option').forEach((btn) => {
        btn.addEventListener('click', () => {
            selectedCatType = btn.dataset.type;
            document.querySelectorAll('.type-option').forEach((el) => el.classList.remove('selected'));
            btn.classList.add('selected');
        });
    });

    const picker = document.getElementById('emoji-picker');
    EMOJIS.forEach((emoji) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'emoji-option' + (emoji === selectedEmoji ? ' selected' : '');
        btn.textContent = emoji;
        btn.addEventListener('click', () => {
            selectedEmoji = emoji;
            picker.querySelectorAll('.emoji-option').forEach((el) => el.classList.remove('selected'));
            btn.classList.add('selected');
        });
        picker.appendChild(btn);
    });

    document.getElementById('tap-blocker').addEventListener('click', () => {
        showPlayButton(!isPlaying);
    });
}

let ytPlayer = null;
let ytPlayerReady = false;
let pendingVideoId = null;

window.onYouTubeIframeAPIReady = function () {
    ytPlayer = new YT.Player('player-div', {
        width: '100%',
        height: '100%',
        playerVars: {
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            iv_load_policy: 3,
            cc_load_policy: 0,
            hl: 'de',
            cc_lang_pref: 'de',
            origin: location.origin
        },
        events: {
            onReady: onPlayerReady,
            onStateChange: onPlayerStateChange
        }
    });
};

function onPlayerReady() {
    ytPlayerReady = true;
    if (pendingVideoId) {
        try {
            ytPlayer.cueVideoById(pendingVideoId);
        } catch (e) { }
        pendingVideoId = null;
    }
}

function onPlayerStateChange(e) {
    const state = e.data;
    if (state === YT.PlayerState.PLAYING) {
        clearTimeout(playRetryTimer);
        isPlaying = true;
        setTapBlocker(true);
        updatePlayButton();
        showPlayButton(false);
        captionsOff();
    } else if (state === YT.PlayerState.PAUSED || state === YT.PlayerState.ENDED || state === YT.PlayerState.CUED) {
        isPlaying = false;
        setTapBlocker(false);
        updatePlayButton();
        showPlayButton(true);
    }
}

function captionsOff() {
    if (!ytPlayerReady || !ytPlayer) return;
    try {
        ytPlayer.setOption('captions', 'track', 'none');
        ytPlayer.loadModule('captions');
        ytPlayer.unloadModule('captions');
    } catch (e) { }
}

function selectMediaType(type) {
    currentMediaType = type;
    setActiveNav(type);
    document.getElementById('category-view').classList.add('hidden');
    document.getElementById('categories-view').classList.remove('hidden');
    document.getElementById('back-btn').classList.add('hidden');
    renderCategories();
}

function setActiveNav(type) {
    document.querySelectorAll('.nav-item').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.nav === type);
    });
}

function handleBack() {
    const titlesOpen = !document.getElementById('category-view').classList.contains('hidden');
    if (titlesOpen) {
        showCategoriesView();
    }
}

function renderCategories() {
    const grid = document.getElementById('category-grid');
    grid.innerHTML = '';
    const categories = data.categories.filter((cat) => cat.type === currentMediaType);
    if (categories.length === 0) {
        const note = document.createElement('p');
        note.className = 'empty-note';
        note.textContent = 'Noch keine Kategorien – Eltern können sie im Elternbereich anlegen.';
        grid.appendChild(note);
        return;
    }
    categories.forEach((cat) => {
        const tile = document.createElement('div');
        tile.className = 'category-tile' + (cat.image ? ' with-image' : '');
        if (!cat.image) {
            tile.style.background = COLORS[categories.indexOf(cat) % COLORS.length];
        }
        tile.addEventListener('click', () => openCategory(cat.id));
        if (cat.image) {
            const wrap = document.createElement('div');
            wrap.className = 'category-image-wrap';
            const img = document.createElement('img');
            img.className = 'category-image';
            img.loading = 'lazy';
            img.src = cat.image;
            img.alt = '';
            wrap.appendChild(img);
            tile.appendChild(wrap);
        } else {
            const emojiEl = document.createElement('div');
            emojiEl.className = 'category-emoji';
            emojiEl.textContent = cat.emoji;
            tile.appendChild(emojiEl);
        }
        const nameEl = document.createElement('div');
        nameEl.className = 'category-name';
        nameEl.textContent = cat.name;
        tile.appendChild(nameEl);
        grid.appendChild(tile);
    });
}

function openCategory(categoryId) {
    currentCategoryId = categoryId;
    currentCategory = data.categories.find((c) => c.id === categoryId);
    const cat = currentCategory;
    if (!cat) return;
    document.getElementById('categories-view').classList.add('hidden');
    document.getElementById('category-view').classList.remove('hidden');
    document.getElementById('back-btn').classList.remove('hidden');
    const headImg = document.getElementById('category-head-image');
    if (cat.image) {
        headImg.src = cat.image;
        headImg.classList.remove('hidden');
        document.getElementById('category-title').textContent = cat.name;
    } else {
        headImg.classList.add('hidden');
        document.getElementById('category-title').textContent = cat.emoji + ' ' + cat.name;
    }
    renderVideos(cat);
}

function showCategoriesView() {
    document.getElementById('category-view').classList.add('hidden');
    document.getElementById('categories-view').classList.remove('hidden');
    document.getElementById('back-btn').classList.add('hidden');
    setActiveNav(currentMediaType);
    currentCategoryId = null;
    currentCategory = null;
    renderCategories();
}

function renderVideos(cat) {
    const grid = document.getElementById('video-grid');
    grid.innerHTML = '';
    if (cat.videos.length === 0) {
        const note = document.createElement('p');
        note.className = 'empty-note';
        note.textContent = 'Diese Kategorie ist noch leer.';
        grid.appendChild(note);
        return;
    }
    cat.videos.forEach((video) => {
        const tile = document.createElement('div');
        tile.className = 'video-tile';
        tile.addEventListener('click', () => playVideo(video));
        const thumbWrap = document.createElement('div');
        thumbWrap.className = 'video-thumb-wrap';
        const img = document.createElement('img');
        img.className = 'video-thumb';
        img.loading = 'lazy';
        img.src = 'https://i.ytimg.com/vi/' + video.videoId + '/hqdefault.jpg';
        img.alt = video.title;
        img.addEventListener('error', () => {
            img.src = 'icon_192.png';
            img.style.objectFit = 'contain';
            img.style.padding = '16px';
        });
        const badge = document.createElement('div');
        badge.className = 'play-badge';
        badge.textContent = '▶';
        thumbWrap.appendChild(img);
        thumbWrap.appendChild(badge);
        const title = document.createElement('div');
        title.className = 'video-title';
        title.textContent = video.title || 'Video';
        tile.appendChild(thumbWrap);
        tile.appendChild(title);
        grid.appendChild(tile);
    });
}

function showPlayButton(keepVisible) {
    const btn = document.getElementById('toggle-play');
    const progress = document.getElementById('video-progress');
    btn.classList.remove('hidden');
    progress.classList.remove('hidden');
    clearTimeout(playButtonTimeout);
    if (!keepVisible) {
        playButtonTimeout = setTimeout(() => {
            btn.classList.add('hidden');
            progress.classList.add('hidden');
        }, 2500);
    }
}

function fmtTime(sec) {
    sec = Math.max(0, Math.floor(sec));
    return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
}

function updateProgressUI() {
    if (!lastPlayerInfo || !lastPlayerInfo.duration) return;
    const pct = Math.min(100, (lastPlayerInfo.currentTime / lastPlayerInfo.duration) * 100);
    document.getElementById('progress-fill').style.width = pct + '%';
    document.getElementById('time-current').textContent = fmtTime(lastPlayerInfo.currentTime);
    document.getElementById('time-remaining').textContent = '-' + fmtTime(lastPlayerInfo.duration - lastPlayerInfo.currentTime);
}

function startProgressPolling() {
    stopProgressPolling();
    progressInterval = setInterval(() => {
        if (ytPlayerReady && ytPlayer && typeof ytPlayer.getCurrentTime === 'function') {
            try {
                const cur = ytPlayer.getCurrentTime();
                const dur = ytPlayer.getDuration();
                if (dur > 0) {
                    lastPlayerInfo = { currentTime: cur, duration: dur };
                } else if (lastPlayerInfo) {
                    lastPlayerInfo.currentTime = cur;
                }
            } catch (e) { }
        }
        updateProgressUI();
    }, 500);
}

function stopProgressPolling() {
    if (progressInterval) {
        clearInterval(progressInterval);
        progressInterval = null;
    }
}

let captionsOffTimer = null;

function startCaptionsOff() {
    clearInterval(captionsOffTimer);
    let tries = 0;
    captionsOffTimer = setInterval(() => {
        captionsOff();
        tries++;
        if (tries >= 24) clearInterval(captionsOffTimer);
    }, 500);
}

function playVideo(video) {
    const isAudio = currentCategory && currentCategory.type === 'audio';
    document.getElementById('audio-cover').classList.toggle('hidden', !isAudio);
    if (ytPlayerReady && ytPlayer) {
        try {
            ytPlayer.cueVideoById(video.videoId);
        } catch (e) { }
    } else {
        pendingVideoId = video.videoId;
    }
    isPlaying = false;
    updatePlayButton();
    lastPlayerInfo = null;
    document.getElementById('progress-fill').style.width = '0%';
    document.getElementById('time-current').textContent = '0:00';
    document.getElementById('time-remaining').textContent = '-0:00';
    setTapBlocker(false);
    showPlayButton(true);
    startCaptionsOff();
    document.getElementById('player-overlay').classList.remove('hidden');
    startProgressPolling();
    setTimeout(requestFullscreen, 100);
}

function setTapBlocker(active) {
    document.getElementById('tap-blocker').classList.toggle('active', active);
}

function attemptPlay(retriesLeft) {
    try {
        ytPlayer.playVideo();
    } catch (e) { }
    clearTimeout(playRetryTimer);
    playRetryTimer = setTimeout(() => {
        if (!isPlaying) {
            if (retriesLeft > 0) {
                attemptPlay(retriesLeft - 1);
            } else {
                setTapBlocker(false);
                document.getElementById('toggle-play').classList.add('hidden');
            }
        }
    }, 600);
}

function togglePlay() {
    if (!ytPlayerReady || !ytPlayer) return;
    if (!isPlaying) {
        attemptPlay(4);
    } else {
        try {
            ytPlayer.pauseVideo();
        } catch (e) { }
        isPlaying = false;
        setTapBlocker(false);
        updatePlayButton();
        showPlayButton(true);
    }
    updatePlayButton();
}

function updatePlayButton() {
    const btn = document.getElementById('toggle-play');
    btn.textContent = isPlaying ? '⏸️' : '▶️';
    btn.title = isPlaying ? 'Pause' : 'Abspielen';
}

function requestFullscreen() {
    const overlay = document.getElementById('player-overlay');
    const el = overlay.requestFullscreen ? overlay : document.documentElement;
    const req = el.requestFullscreen || el.webkitRequestFullscreen || el.webkitRequestFullScreen;
    if (req) {
        try {
            req.call(el);
        } catch (e) {
            console.log('Vollbild nicht möglich:', e);
        }
    }
}

function exitFullscreen() {
    const exit = document.exitFullscreen || document.webkitExitFullscreen || document.webkitCancelFullScreen;
    if (exit && (document.fullscreenElement || document.webkitFullscreenElement)) {
        exit.call(document);
    }
}

function closeVideo() {
    exitFullscreen();
    clearTimeout(playButtonTimeout);
    clearTimeout(playRetryTimer);
    clearInterval(captionsOffTimer);
    stopProgressPolling();
    if (ytPlayerReady && ytPlayer) {
        try {
            ytPlayer.stopVideo();
        } catch (e) { }
    }
    isPlaying = false;
    updatePlayButton();
    document.getElementById('toggle-play').classList.remove('hidden');
    document.getElementById('video-progress').classList.add('hidden');
    document.getElementById('audio-cover').classList.add('hidden');
    document.getElementById('player-overlay').classList.add('hidden');
}

function parseYouTubeId(input) {
    const str = input.trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(str)) return str;
    let match = str.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    return match ? match[1] : null;
}

function openPinModal() {
    if (Date.now() < pinLockedUntil) {
        showToast('Zu viele falsche Versuche – bitte kurz warten.');
        return;
    }
    pinEntry = '';
    renderPinDots();
    document.getElementById('pin-error').classList.add('hidden');
    document.getElementById('pin-modal').classList.remove('hidden');
}

function closePinModal() {
    document.getElementById('pin-modal').classList.add('hidden');
    pinEntry = '';
}

function renderPinDots() {
    const dots = document.getElementById('pin-dots');
    dots.innerHTML = '';
    for (let i = 0; i < 4; i++) {
        const dot = document.createElement('div');
        dot.className = 'pin-dot' + (i < pinEntry.length ? ' filled' : '');
        dots.appendChild(dot);
    }
}

function initPinPad() {
    const pad = document.getElementById('pin-pad');
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'];
    pad.innerHTML = '';
    keys.forEach((key) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        if (key === '') {
            btn.className = 'pin-key empty';
            btn.disabled = true;
        } else {
            btn.className = 'pin-key';
            btn.textContent = key;
            btn.addEventListener('click', () => handlePinKey(key));
        }
        pad.appendChild(btn);
    });
}

function handlePinKey(key) {
    if (key === '⌫') {
        pinEntry = pinEntry.slice(0, -1);
        renderPinDots();
        return;
    }
    if (pinEntry.length >= 4) return;
    pinEntry += key;
    renderPinDots();
    if (pinEntry.length === 4) {
        setTimeout(checkPin, 250);
    }
}

function checkPin() {
    if (pinEntry === data.pin) {
        pinAttempts = 0;
        closePinModal();
        openParentModal();
    } else {
        pinAttempts++;
        pinEntry = '';
        renderPinDots();
        if (pinAttempts >= 3) {
            pinLockedUntil = Date.now() + 30000;
            pinAttempts = 0;
            document.getElementById('pin-error').classList.remove('hidden');
        } else {
            showToast('Falsche PIN – noch ' + (3 - pinAttempts) + ' Versuche.');
        }
    }
}

function openParentModal() {
    document.getElementById('parent-modal').classList.remove('hidden');
    document.getElementById('new-cat-name').value = '';
    document.getElementById('new-video-url').value = '';
    document.getElementById('new-pin').value = '';
    document.getElementById('pin-status').textContent = '';
    document.getElementById('pin-status').className = 'form-hint';
    document.getElementById('parent-video-section').style.display = 'none';
    renderParentCategories();
}

function closeParentModal() {
    document.getElementById('parent-modal').classList.add('hidden');
    showCategoriesView();
}

function renderParentCategories() {
    const list = document.getElementById('parent-category-list');
    list.innerHTML = '';
    if (data.categories.length === 0) {
        const note = document.createElement('p');
        note.className = 'empty-note';
        note.textContent = 'Noch keine Kategorien.';
        list.appendChild(note);
        return;
    }
    data.categories.forEach((cat) => {
        const item = document.createElement('div');
        item.className = 'parent-item';

        const color = document.createElement('div');
        color.className = 'cat-color';
        color.style.background = COLORS[data.categories.indexOf(cat) % COLORS.length];

        const main = document.createElement('div');
        main.className = 'item-main';
        const nameWrap = document.createElement('div');
        nameWrap.className = 'item-name';
        const emojiBtn = document.createElement('button');
        emojiBtn.type = 'button';
        emojiBtn.className = 'emoji-option';
        emojiBtn.textContent = cat.emoji;
        emojiBtn.title = 'Emoticon wechseln';
        emojiBtn.addEventListener('click', () => {
            const idx = EMOJIS.indexOf(cat.emoji);
            cat.emoji = EMOJIS[(idx + 1) % EMOJIS.length];
            emojiBtn.textContent = cat.emoji;
            saveData();
        });
        const nameInput = document.createElement('input');
        nameInput.type = 'text';
        nameInput.value = cat.name;
        nameInput.maxLength = 30;
        nameInput.addEventListener('change', () => {
            cat.name = nameInput.value.trim() || cat.name;
            nameInput.value = cat.name;
            saveData();
        });
        nameWrap.appendChild(emojiBtn);
        nameWrap.appendChild(nameInput);
        const count = document.createElement('span');
        count.className = 'item-url';
        count.textContent = (cat.type === 'audio' ? '🎧 Hörspiel' : '📺 Video') + ' – ' +
            cat.videos.length + (cat.videos.length === 1 ? ' Titel' : ' Titel');
        main.appendChild(nameWrap);
        main.appendChild(count);

        const typeBtn = document.createElement('button');
        typeBtn.type = 'button';
        typeBtn.className = 'btn secondary';
        typeBtn.textContent = cat.type === 'audio' ? '🎧' : '📺';
        typeBtn.title = 'Typ wechseln (Video/Hörspiel)';
        typeBtn.addEventListener('click', () => {
            cat.type = cat.type === 'audio' ? 'video' : 'audio';
            saveData();
            renderParentCategories();
        });

        const imgBtn = document.createElement('button');
        imgBtn.type = 'button';
        imgBtn.className = 'btn secondary';
        imgBtn.textContent = cat.image ? '🖼️ Bild: ' + cat.image : '🖼️ Bild';
        imgBtn.title = 'Kategorie-Bild setzen oder entfernen';
        imgBtn.addEventListener('click', () => {
            const value = prompt(
                'Bild-Dateiname aus dem App-Ordner (leer lassen = Emoticon):',
                cat.image || ''
            );
            if (value === null) return;
            cat.image = value.trim() || undefined;
            saveData();
            renderParentCategories();
        });

        const videosBtn = document.createElement('button');
        videosBtn.type = 'button';
        videosBtn.className = 'btn secondary';
        videosBtn.textContent = '🎬 Titel';
        videosBtn.addEventListener('click', () => openParentVideos(cat.id));

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn danger';
        delBtn.textContent = '🗑️';
        delBtn.title = 'Kategorie löschen';
        delBtn.addEventListener('click', () => {
            if (confirm('Kategorie "' + cat.name + '" wirklich löschen?')) {
                data.categories = data.categories.filter((c) => c.id !== cat.id);
                saveData();
                renderParentCategories();
            }
        });

        item.appendChild(color);
        item.appendChild(main);
        item.appendChild(typeBtn);
        item.appendChild(imgBtn);
        item.appendChild(videosBtn);
        item.appendChild(delBtn);
        list.appendChild(item);
    });
}

function openParentVideos(categoryId) {
    currentCategoryId = categoryId;
    const cat = data.categories.find((c) => c.id === categoryId);
    if (!cat) return;
    document.getElementById('parent-video-section').style.display = 'block';
    const parentImg = document.getElementById('parent-cat-image');
    if (cat.image) {
        parentImg.src = cat.image;
        parentImg.classList.remove('hidden');
        document.getElementById('parent-cat-title').textContent = cat.name;
    } else {
        parentImg.classList.add('hidden');
        document.getElementById('parent-cat-title').textContent = cat.emoji + ' ' + cat.name;
    }
    renderParentVideos(cat);
    document.getElementById('parent-video-section').scrollIntoView({ behavior: 'smooth' });
}

function renderParentVideos(cat) {
    const list = document.getElementById('parent-video-list');
    list.innerHTML = '';
    if (cat.videos.length === 0) {
        const note = document.createElement('p');
        note.className = 'empty-note';
        note.textContent = 'Noch keine Titel in dieser Kategorie.';
        list.appendChild(note);
        return;
    }
    cat.videos.forEach((video, index) => {
        const item = document.createElement('div');
        item.className = 'parent-item';

        const thumb = document.createElement('img');
        thumb.src = 'https://i.ytimg.com/vi/' + video.videoId + '/mqdefault.jpg';
        thumb.alt = '';
        thumb.style.width = '70px';
        thumb.style.height = '40px';
        thumb.style.borderRadius = '6px';
        thumb.style.objectFit = 'cover';
        thumb.style.flexShrink = '0';

        const main = document.createElement('div');
        main.className = 'item-main';
        const titleInput = document.createElement('input');
        titleInput.type = 'text';
        titleInput.value = video.title;
        titleInput.placeholder = 'Titel';
        titleInput.maxLength = 60;
        titleInput.addEventListener('change', () => {
            video.title = titleInput.value.trim() || 'Titel';
            titleInput.value = video.title;
            saveData();
        });
        const urlLabel = document.createElement('span');
        urlLabel.className = 'item-url';
        urlLabel.textContent = 'https://youtu.be/' + video.videoId;
        main.appendChild(titleInput);
        main.appendChild(urlLabel);

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn danger';
        delBtn.textContent = '🗑️';
        delBtn.title = 'Titel entfernen';
        delBtn.addEventListener('click', () => {
            cat.videos.splice(index, 1);
            saveData();
            renderParentVideos(cat);
        });

        item.appendChild(thumb);
        item.appendChild(main);
        item.appendChild(delBtn);
        list.appendChild(item);
    });
}

function addCategory() {
    const input = document.getElementById('new-cat-name');
    const name = input.value.trim();
    if (!name) {
        showToast('Bitte einen Namen angeben.');
        return;
    }
    const cat = { id: uid('c'), name: name, emoji: selectedEmoji, type: selectedCatType, videos: [] };
    data.categories.push(cat);
    saveData();
    input.value = '';
    renderParentCategories();
    showToast('Kategorie "' + name + "' angelegt.");
}

function addVideo() {
    const cat = data.categories.find((c) => c.id === currentCategoryId);
    if (!cat) {
        showToast('Bitte zuerst eine Kategorie auswählen.');
        return;
    }
    const input = document.getElementById('new-video-url');
    const videoId = parseYouTubeId(input.value);
    if (!videoId) {
        showToast('Kein gültiger YouTube-Link.');
        return;
    }
    if (cat.videos.some((v) => v.videoId === videoId)) {
        showToast('Dieser Titel ist schon in der Kategorie.');
        return;
    }
    cat.videos.push({ id: uid('v'), videoId: videoId, title: 'Titel' });
    saveData();
    input.value = '';
    renderParentVideos(cat);
    showToast('Titel hinzugefügt – Name kann unten geändert werden.');
}

function changePin() {
    const input = document.getElementById('new-pin');
    const status = document.getElementById('pin-status');
    const value = input.value.trim();
    if (!/^\d{4}$/.test(value)) {
        status.textContent = 'Bitte eine 4-stellige PIN mit Zahlen eingeben.';
        status.className = 'form-hint error';
        return;
    }
    data.pin = value;
    saveData();
    input.value = '';
    status.textContent = 'PIN wurde geändert.';
    status.className = 'form-hint success';
}

let toastTimeout = null;
function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.remove('hidden');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toast.classList.add('hidden'), 3000);
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        if (!document.getElementById('player-overlay').classList.contains('hidden')) {
            closeVideo();
        } else if (!document.getElementById('pin-modal').classList.contains('hidden')) {
            closePinModal();
        } else if (!document.getElementById('parent-modal').classList.contains('hidden')) {
            closeParentModal();
        }
    }
});

init();
initPinPad();
