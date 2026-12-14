// Iz kontakt forme se upit salje na moj licni mail :)

document.querySelector("#upit_forma").addEventListener('submit', (e) => {
    e.preventDefault();

    const mojMail = 'isakcamdzic12@gmail.com';
    const podaci = new FormData(e.target);

    const ime = podaci.get('ime');
    const email = podaci.get('email');
    const tema = podaci.get('tema');
    const poruka = podaci.get('poruka');

    const subject = `Upit: ${tema}`;
    const body = `Ime i prezime: ${ime}\nE-mail: ${email}\nTema: ${tema}\n\nPoruka:\n${poruka}`;

    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(mojMail)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    window.open(gmailUrl, '_blank');
    e.target.reset();
})