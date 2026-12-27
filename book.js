const reader = document.createElement('main');
reader.className = 'reader';
const book = document.createElement('div');
book.className = 'book';
const pages = [
    document.querySelector('header'),
    ...document.querySelectorAll('main > section:nth-child(-n+2)'),
    document.querySelector('#roadmap-heading'),
    ...document.querySelectorAll('.roadmap-item'),
    document.querySelector('footer')
];
const contents = document.createElement('div');
contents.append(pages[3]);
for (const chapter of pages.slice(4, 8)) {
    const entry = document.createElement('p');
    entry.textContent = chapter.querySelector('h3').textContent;
    contents.append(entry);
}
pages[3] = contents;
const end = document.createElement('div');
end.textContent = 'The end';
pages.push(end);
const sheets = [];
for (let i = 0; i < pages.length; i += 2) {
    const sheet = document.createElement('div');
    sheet.className = 'sheet';
    pages.slice(i, i + 2).forEach((content, side) => {
        const face = document.createElement('div');
        face.className = side ? 'face reverse' : 'face';
        face.append(content);
        sheet.append(face);
    });
    sheets.push(sheet);
    book.append(sheet);
}
const controls = document.createElement('nav');
controls.innerHTML = '<button type="button">Back</button> <span aria-live="polite"></span> <button type="button">Open book</button>';
const [back, next] = controls.querySelectorAll('button');
let position = 0;
function show(value) {
    position = value;
    book.style.setProperty('--offset', position === 0 ? '-25%' : position === sheets.length ? '25%' : '0%');
    sheets.forEach((sheet, i) => {
        sheet.classList.toggle('turned', i < position);
        sheet.style.zIndex = i < position ? i + 1 : sheets.length - i;
        sheet.children[0].inert = i !== position;
        sheet.children[1].inert = i !== position - 1;
    });
    back.disabled = position === 0;
    next.textContent = position === 0 ? 'Open book' : position === sheets.length ? 'Read again' : 'Turn page';
    controls.querySelector('span').textContent = position === 0 ? 'Front cover' : position === sheets.length ? 'Back cover' : 'Pages ' + (2 * position) + '–' + (2 * position + 1);
}
next.onclick = () => show((position + 1) % (sheets.length + 1));
back.onclick = () => show(position - 1);
book.onclick = event => {
    const face = event.target.closest('.face');
    if (face && !getSelection().toString()) show(position + (face.classList.contains('reverse') ? -1 : 1));
};
reader.append(book, controls);
document.querySelector('main').replaceWith(reader);
reader.id = 'main-content';
show(0);
