# Nu, pogodi!

Veebiversioon munapüüdmise mängust, kus hunt korjab korviga mune.

A web version of the egg-catching game in which the wolf collects eggs in a basket.

---

## Eesti keeles

### Päritolu

See mäng põhineb Nõukogude LCD-käsimängul **«Ну, погоди!»** (Elektronika IM-02), mida toodeti 1980. aastatel. Eestis ja mujal Ida-Euroopas oli see väga levinud.

Originaalis juhib mängija hunti nelja nupuga. Neli kana munevad ning munad veerevad mööda nelja renni alla. Hunt peab korvi õigesse nurka liigutama. Iga püütud muna annab ühe punkti. Kui muna kukub maha, saab mängija trahvi. Kolm täit trahvi lõpetavad mängu.

Seadmel olid kaks raskusastet:

- **Mäng A** — munad tulid kolmest rennist.
- **Mäng B** — munad tulid kõigist neljast rennist ja tempo oli alguses kiirem.

Kui jänes vaatas maja aknast välja ja muna kukkus, läks kaotsi ainult pool elu. 200 ja 500 punkti pealt trahvid kustusid. Pärast 999 punkti algas skoor uuesti nullist. Seade töötas ka kellana ja äratuskellana.

Elektroonika IM-02 ise põhines Nintendo Game & Watchi mängul *Egg* (EG-26). Tegelased võeti multifilmist «Nu, pogodi!».

See projekt on selle mängu veebiversioon. See ei ole originaalseadme täpne koopia ega kasuta originaali püsiwara ega ekraanigraafikat.

### Mida oleme originaaliga võrreldes muutnud

- Mäng töötab brauseris, praegu lauaarvuti jaoks.
- Renne on **kuus**, kolm kummalgi pool, originaali nelja asemel.
- Hunti juhitakse **nooleklahvidega**: `←` ja `→` vahetavad poolt, `↑` ja `↓` liigutavad korvi üles ja alla.
- Nupud **Mäng A** ja **Mäng B** on eemaldatud. Kõik kuus renni on korraga töös.
- Mäng algab esimese noolevajutusega.
- Ekraanil on korraga mitu muna: alguses kaks, 12 punkti pealt kolm ja 40 punkti pealt neli.
- Uus muna läheb tühja renni. Munad ei kuhju enam ühte ritta.
- Munade saabumine on nihkes, et neid jõuaks nooltega püüda.
- Igal rennil on neli nähtavat munakohta. Viimane koht on korvi ees, nii et muna ei paista korvis olevat enne püüdmist.
- Iga muna liigutus teeb vaikse heli.
- Alles on jäänud jänese poolik trahv, kolm elu, trahvide kustumine 200 ja 500 punkti pealt, tempo tõus ning kella- ja äratusrežiim.

### Käivitamine

Ava `index.html` brauseris või käivita projekti kaustas:

```bash
python3 -m http.server 8765
```

Seejärel ava [http://127.0.0.1:8765/](http://127.0.0.1:8765/).

### Juhtimine

| Klahv | Tegevus |
| --- | --- |
| `←` `→` | Liiguta hunti vasakule või paremale |
| `↑` `↓` | Liiguta korvi üles või alla |
| `T` | Näita kella |
| `M` | Lülita heli sisse või välja |

---

## English

### Origin

This game is based on the Soviet LCD handheld **«Nu, pogodi!»** (Elektronika IM-02), produced in the 1980s. It was widely known in Estonia and elsewhere in Eastern Europe.

In the original, the player moves the wolf with four buttons. Four hens lay eggs, and the eggs roll down four chutes. The wolf has to place the basket at the matching corner. Each caught egg scores one point. A dropped egg is a penalty. Three full penalties end the game.

The device had two difficulty levels:

- **Game A** — eggs came from three chutes.
- **Game B** — eggs came from all four chutes, and the starting pace was faster.

If the hare was looking out of the house window when an egg fell, the player lost only half a life. Penalties were cleared at 200 and 500 points. After 999 points the score started again from zero. The device also worked as a clock and an alarm clock.

Elektronika IM-02 itself was based on Nintendo Game & Watch *Egg* (EG-26). The characters were taken from the cartoon *Nu, pogodi!*.

This project is a web version of that game. It is not an exact copy of the original device, and it does not use the original firmware or screen artwork.

### What we changed compared with the original

- The game runs in the browser and is currently aimed at desktop play.
- There are **six** chutes, three on each side, instead of the original four.
- The wolf is controlled with the **arrow keys**: `←` and `→` change sides, `↑` and `↓` move the basket up and down.
- The **Game A** and **Game B** buttons have been removed. All six chutes are active at once.
- The game starts on the first arrow-key press.
- Several eggs can be on screen at once: two at the start, three from 12 points, and four from 40 points.
- A new egg is laid on an empty chute, so eggs no longer pile up on a single ramp.
- Egg arrivals are staggered so they can still be caught with the arrow keys.
- Each chute has four visible egg positions. The last position is in front of the basket, so an egg does not look caught before it actually is.
- Every egg movement plays a quiet sound.
- The hare’s half penalty, three lives, penalty clears at 200 and 500 points, rising speed, and the clock and alarm modes are still present.

### Running the game

Open `index.html` in a browser, or start a local server in the project folder:

```bash
python3 -m http.server 8765
```

Then open [http://127.0.0.1:8765/](http://127.0.0.1:8765/).

### Controls

| Key | Action |
| --- | --- |
| `←` `→` | Move the wolf left or right |
| `↑` `↓` | Move the basket up or down |
| `T` | Show the clock |
| `M` | Turn sound on or off |
