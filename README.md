# OOP Garage — Object-Oriented Programming Lab

**Live demo:** https://pdrikos21.github.io/oop-garage/

- **Τι κάνει:** Οπτικοποιεί βήμα προς βήμα τις έννοιες του αντικειμενοστραφούς προγραμματισμού (κλάσεις, αντικείμενα, encapsulation, inheritance, polymorphism, abstraction, composition) εκτελώντας **πραγματικές JavaScript κλάσεις** οχημάτων, και δείχνει τον ίδιο σχεδιασμό σε **Java, C# και C++**. Διαθέσιμο στα **αγγλικά και στα ελληνικά**.
- **Hooks:** `useState` (λειτουργία, μάθημα, playground, cursor, status, γλώσσες), `useEffect` (playback με `setTimeout` / `clearTimeout`, αποθήκευση γλώσσας, scroll), `useMemo` (εκτέλεση του script σε frames, μεταφράσεις), `useRef` (αναφορές σε DOM για scroll), `useContext` (η γλώσσα φτάνει σε όλα τα components).
- **Εκτέλεση:** `npm install` και `npm run dev`. Χωρίς backend, χωρίς άλλες βιβλιοθήκες πέρα από React και Vite.

## Τι βλέπει ο χρήστης

- **Class diagram (UML)** σε SVG, που χτίζεται με reflection από τις ίδιες τις κλάσεις. Φωτίζει την κλάση που εκτελείται
  και τη διαδρομή της αναζήτησης μεθόδου (π.χ. `RaceCar -> Car -> Vehicle`).
- **Κώδικας σε 4 γλώσσες**: JavaScript (αυτή που εκτελείται), Java, C# και C++. Η μέθοδος που τρέχει φωτίζεται σε
  κάθε γλώσσα (π.χ. `fuel` -> `getFuel()` στη Java, property `Fuel` στη C#, `fuel() const` στη C++). Τα σχόλια
  εξηγούν τις διαφορές: constructors που δεν κληρονομούνται, `super` / `base` / `Vehicle::`, abstract κλάσεις
  που ο compiler απορρίπτει.
- **Αντικείμενα** στη μνήμη: public και private πεδία, ταχύτητα, καύσιμο, αναφορά `#engine -> engine1`.
- **Call stack και console**: κλήσεις `super`, delegation προς το engine, σφάλματα που ανεβαίνουν επίπεδο προς επίπεδο.
- **6 μαθήματα** (Classes & objects, Encapsulation, Inheritance, Polymorphism, Abstraction, Composition) και
  **Playground** όπου ο χρήστης δημιουργεί αντικείμενα και καλεί μεθόδους με κουμπιά.
- **Δύο γλώσσες διεπαφής** (EN / ΕΛ): αυτόματη ανίχνευση από τον browser και αποθήκευση της επιλογής.

## Πώς δουλεύει

1. **Domain** (`src/domain`): `Vehicle` (abstract, `#fuel`, `static count`), `Car` (έχει `Engine`), `RaceCar`
   (τρίτο επίπεδο κληρονομικότητας, χωρίς constructor), `Motorcycle`, `Scooter` (σκόπιμα ελλιπής) και `Engine`.
   Είναι καθαρός κώδικας χωρίς καμία γραμμή για το lab.
2. **Instrumentation** (`src/lab/instrument.js`): κάθε μέθοδος και getter των prototypes τυλίγεται μία φορά.
   Το `this` μένει το πραγματικό αντικείμενο, άρα τα private πεδία λειτουργούν κανονικά.
3. **Runner** (`src/lab/runner.js`): εκτελεί ένα script ενεργειών (`new`, `call`, `set`, `instanceof`...) σε πραγματικά
   αντικείμενα και καταγράφει ένα αμετάβλητο **frame** μετά από κάθε γεγονός: lookup, call, return, throw, getter.
   Τα μηνύματα αποθηκεύονται ως κλειδιά, οπότε η αλλαγή γλώσσας δεν ξανατρέχει τίποτα.
4. **React** απλώς κάνει replay των frames (Prev / Play / Next), όπως ένας debugger.

Οι εκδόσεις Java και C++ ελέγχθηκαν με τους πραγματικούς compilers (`javac`, `g++ -Wall -Wextra`): δίνουν τα ίδια
αποτελέσματα με τη JavaScript, και η ελλιπής `Scooter` απορρίπτεται με το σφάλμα που αναφέρουν τα σχόλια.

## Δομή

```text
src/
├── App.jsx                   # όλο το state, playback, γλώσσα
├── components/               # LanguageSwitch, LessonPanel, PlaybackBar, ClassDiagram,
│                             # CodeViewer, ObjectsPanel, VehicleIcon, Inspector
├── domain/                   # οι πραγματικές κλάσεις οχημάτων (JavaScript)
├── translations/             # ο ίδιος σχεδιασμός σε java/, csharp/, cpp/
├── lab/
│   ├── classInfo.js          # ό,τι δεν δίνει το reflection (private πεδία, layout)
│   ├── reflection.js         # αλυσίδα κληρονομικότητας, method lookup, μέλη κλάσης
│   ├── instrument.js         # tracing των μεθόδων
│   ├── runner.js             # script -> frames
│   ├── codeRanges.js         # γραμμές κώδικα μιας μεθόδου, σε όλες τις γλώσσες
│   ├── codeLanguages.js      # ονόματα μελών ανά γλώσσα (getFuel, Fuel, fuel)
│   └── playground.js         # κλικ -> ενέργειες
├── i18n/                     # en.js, el.js, translate, React context
├── data/lessons.json         # τα μαθήματα, στα αγγλικά και στα ελληνικά
└── styles.css
tests/lab.test.js
```

## Εντολές

```bash
npm install
npm run dev      # development server
npm test         # unit tests (Node test runner)
npm run build    # production build
```

Στο `vite.config.js` το `keepNames: true` κρατά τα πραγματικά ονόματα των κλάσεων στο production build·
χωρίς αυτό ο minifier θα μετονόμαζε το `Vehicle` σε ένα γράμμα.

## Tests

34 unit tests: συμπεριφορά των κλάσεων, reflection, εντοπισμός γραμμών κώδικα **σε όλες τις 4 γλώσσες για κάθε
μέλος κάθε κλάσης**, ότι κάθε μάθημα αποτυγχάνει **μόνο** στα βήματα που πρέπει, method lookup, `super`, delegation,
call stack, ανεξάρτητα snapshots, και ότι κάθε μήνυμα και κάθε κείμενο μαθήματος υπάρχει και στις δύο γλώσσες.