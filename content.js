// Все, что меняется: тексты, фотографии, песни.
// photo: путь к снимку. Снимки не обрезаются.
const ZINE = {
  title: ["До океана", "далеко"],
  text: "В Москве нет океана, но есть Surf Coffee. Внутри доски для серфинга, пальмы и теплый свет, играет музыка и никто не спешит, как будто за дверью пляж. А за дверью холодно, серо, и все куда-то бегут.\nЯ снимаю эту разницу: как в одном городе, буквально через стенку, существуют два противоположных настроения.",
  credit: "ЗИН 2026-27 / Пак Тамара / Б24УКИ02",
  songsTitle: "Плейлист",
  songsText: "Эти песни чаще всего ассоциируются у нас с серфом. Они играют в кофейнях, музыку для которых собирает объединение Propaganda Machine by Surf Coffee.",
  pages: [
    { kind: "cover", photo: "photos/cover.jpg", y: 1, shade: .12, art: "front", bar: ["ЗИМА", "2027"], kiss: true, note: "Учебный фотопроект о кофейнях Surf Coffee в Москве" },
    { kind: "waves" }, { kind: "text", logo: "logo.png" },
    { kind: "word", color: "#ffffff", ink: "#000000", words: ["Снаружи", "холодно"], note: "Москва, зима" }, { kind: "word", color: "#e40520", ink: "#ffffff", words: ["Внутри", "лето"], note: "Surf Coffee, круглый год" },
    // снимки не обрезаются. fit: "full" - на всю страницу. shots: [файл, x, y, высота, наклон в градусах] на листе 1050 x 1400,
    // минус - отступ от правого или нижнего края, "c" - по центру, "right" - вплотную к правому краю
    { label: "Снаружи", shots: [["photos/facade.jpg", "c", "c", 1080]] }, { bg: "#e40520", label: "Изнутри", shots: [["photos/window.jpg", "c", "c", 1080]] },
    { label: "Фасады", shots: [["photos/terrace.jpg", 84, 84, 1060]] }, { shots: [["items/bag.png", 62, 62, 470, -9], ["photos/brick.jpg", -84, -84, 760]] },
    { photo: "photos/surf.jpg", fit: "full" }, { label: "Вывески", shots: [["photos/sign.jpg", "c", "c", 960]] },
    { bg: "#e40520", label: "Зимний вечер", shots: [["photos/flags.jpg", "c", "c", 1080]] }, { shots: [["photos/stone.jpg", "c", "c", 1080]] },
    { label: "Surf News", shots: [["photos/news.jpg", "c", "c", 1000]] }, { photo: "photos/tree.jpg", fit: "full" },
    { label: "За стойкой", shots: [["photos/shop.jpg", 64, 64, 620], ["items/box.png", 510, 180, 400], ["items/mug.png", 70, 860, 360], ["photos/ocean.jpg", -64, -64, 620]] }, { photo: "photos/queue.jpg", fit: "full" },
    { label: "У бара", shots: [["photos/counter.jpg", 84, -110, 1080]] }, { shots: [["photos/love.jpg", -84, 84, 1080]] },
    { kind: "story", side: 0, photo: "photos/friends.jpg", half: 467, head: "До океана далеко", script: "Зайти", plain: "на пять минут...", text: "Спот легко узнать даже в метель. Снаружи минус пятнадцать, пробки и серое небо, а ты открываешь дверь, и навстречу выходит лето: доски у стены, пальмы в кадках и музыка, под которую сама качается голова.\nЗдесь тебя встречают как своего, даже если ты пришел впервые. Снимай пуховик, бери фильтр и занимай место у окна. Отсюда поток машин похож на прибой." },
    { kind: "story", side: 1, photo: "photos/friends.jpg", half: 467, head: "Зима 2027", script: "остаться", plain: "...и", text: "Океана рядом нет, и это нормально. Волна здесь другая: она собирается из разговоров, музыки, шума кофемашины и людей, которые пришли поработать на час, а сидят до вечера.\nСерфить в одиночку скучно, поэтому зови друзей. Доска не нужна, гидрокостюм тоже. Нужны только свободный вечер и желание никуда не торопиться. Остальное сварят на баре." },
    { label: "У окна", shots: [["photos/armchair.jpg", "right", "c", 1060]] }, { shots: [["photos/mic.jpg", 0, "c", 1060]] },
    { label: "За столиком", shots: [["photos/desk.jpg", "c", "c", 1100]] }, { shots: [["photos/laptop.jpg", 64, 64, 620], ["items/brownie.png", 600, 170, 390], ["items/advent.png", 50, 850, 370], ["photos/cups.jpg", -64, -64, 620]] },
    { bg: "#282828", label: "Музыка", shots: [["photos/music.jpg", "c", "c", 1000]] }, { bg: "#282828", shots: [["photos/punk.jpg", "c", "c", 1000]] },
    { kind: "grid", title: "Детали", cells: [["photos/table.jpg", "Стол"]] }, { kind: "grid", cells: [["photos/sofa.jpg", "Диван"], ["photos/mic-close.jpg", "Микрофон"], ["photos/machine.jpg", "Кофемашина"], ["photos/vinyl.jpg", "Пластинки"]] },
    { bg: "#070504", label: "До встречи", shots: [["photos/seeya.jpg", "c", "c", 900]] }, { photo: "photos/neon.jpg", fit: "full" },
    { kind: "tracks", logo: "logo-propaganda.png" }, { kind: "waves" },
    { kind: "back", color: "#282828", logo: "logo-text.png" }
  ],
  intro: 8, // за сколько секунд самая первая песня поднимается из тишины
  fade: 6, // сколько секунд одна песня перетекает в другую
  // Как радио: песня входит с секунды cue, а дальше ее время идет, даже когда слышна другая.
  tracks: [
    { name: "Pink + White", by: "Frank Ocean", src: "music/01.mp3", cover: "music/01.jpg", cue: 0, gap: .35 },
    { name: "Merry Christmas, Please Don't Call", by: "Bleachers", src: "music/05.mp3", cover: "music/05.jpg", cue: 33, vol: .85, fade: 8, gap: .35 },
    { name: "DtMF", by: "Bad Bunny", src: "music/06.mp3", cover: "music/06.jpg", cue: 13.3, vol: .72, fade: 8, gap: .2 },
    { name: "Fakin Jax", by: "InI, Pete Rock", src: "music/02.mp3", cover: "music/02.jpg", cue: 20, fade: 8, gap: .3 },
    { name: "People Get Up And Drive Your Funky Soul", by: "James Brown", src: "music/03.mp3", cover: "music/03.jpg", cue: 34, fade: 9, gap: .3 }
  ],
  // номер песни для каждого разворота: обложка, 1, 2 ... последний, задняя обложка
  score: [0, 0, 0, 0, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 4, 4, 4, 4]
};
