/* Μνημόνιο Τσέπης — assets/cards.js
   Δομή κάρτας παρμένη από το ΚΟΚ Τσέπης (giadokimes/KOK2025, render()/CSS .card):
   border-left = χρώμα κατηγορίας · severity-bar πάνω · name + inline badges ·
   article · details (ποσό/ποινή/μέτρο) · desc-toggle → inline ανάπτυγμα · αγαπημένο.
   Προσαρμογή στο πεδίο: ΟΧΙ checklist, ΟΧΙ chip επαλήθευσης στη σύνοψη,
   1–2 ΣΗΜΕΙΑ ΠΡΟΣΟΧΗΣ μέσα στο ανάπτυγμα. Η επαλήθευση φαίνεται μόνο εκεί.
   Δεν αγγίζει core.js, domains, legal.js, modals, PDF, signs, ids/πεδία.
   Καμία δικτυακή κλήση. Κανένας ήχος — εργαλείο πεδίου. */
(function () {
  "use strict";
  if (window.__mnCards) return;
  window.__mnCards = true;

  var CAT = { episodes:"#e5484d", noise:"#22d3ee", dv:"#8b5cf6", animals:"#30a46c",
              shops:"#f5a524", minors:"#f97316", kok:"#2f6fed", planning:"#60a5fa" };
  var REG = { autep:"ΑΥΤΕΠΑΓΓΕΛΤΟ", egklisi:"ΕΓΚΛΗΣΗ", prostimo:"ΠΡΟΣΤΙΜΟ" };
  var LABEL = { dark:"ΣΚΟΤΕΙΝΟ ΣΗΜΕΙΟ", "new":"ΝΕΑ ΤΡΟΠΟΠΟΙΗΣΗ", doubt:"ΣΗΜΕΙΟ ΑΜΦΙΒΟΛΙΑΣ", pair:"ΣΥΓΧΥΣΗ ΔΙΑΤΑΞΕΩΝ" };
  var RANK = { dark:0, "new":1, pair:2, doubt:3 };

  var TRAP = {
    "pk-468":["dark","Τα πταίσματα ΚΑΤΑΡΓΗΘΗΚΑΝ (ΠΚ 468, ισχύς 1.7.2019). Κάθε χαρακτηρισμός «πταίσμα» σε έγγραφο είναι λάθος."],
    "pk-18":["dark","Μόνο κακουργήματα και πλημμελήματα. Ό,τι τιμωρείται μόνο με «κράτηση» δεν είναι πλημμέλημα — άρα όχι αυτόφωρη διαδικασία."],
    "pk-51":["dark","Η «κράτηση» δεν είναι πλέον ποινή στερητικής της ελευθερίας. Δεν υπάρχει μετατροπή κράτησης→φυλάκισης."],
    "n3904-31":["pair","Άδεια ΕΡΓΑΣΙΑΣ σε ΚΥΕ: δεν γίνεται σύλληψη, αλλά Η ΣΦΡΑΓΙΣΗ ΠΑΡΑΜΕΝΕΙ. Μην τη συγχέεις με την άδεια λειτουργίας."],
    "n3904-31-8":["pair","Άδεια ΕΡΓΑΣΙΑΣ σε ΚΥΕ: δεν γίνεται σύλληψη, αλλά Η ΣΦΡΑΓΙΣΗ ΠΑΡΑΜΕΝΕΙ. Μην τη συγχέεις με την άδεια λειτουργίας."],
    "n5369-58":["new","ΠΚ 167 ΑΛΛΑΞΕ 21.12.2026. Βία κατά αστυνομικού: τουλάχιστον 2 έτη ΚΑΙ χρηματική — όχι «έως 3 έτη ή χρηματική»."],
    "pk-167-2026":["new","ΠΚ 167 ΑΛΛΑΞΕ 21.12.2026. Βία κατά αστυνομικού: τουλάχιστον 2 έτη ΚΑΙ χρηματική."],
    "pk-167":["new","ΠΚ 167 ΑΛΛΑΞΕ 21.12.2026. Η §3 ενεργοποιείται και με το «ΦΕΡΕΙ» αντικείμενα, όχι μόνο με χρήση."],
    "pk-313":["pair","Συμπλοκή = 313, ΟΧΙ 189. Απαιτεί τουλάχιστον ΕΠΙΚΙΝΔΥΝΗ βλάβη· με μώλωπες δεν είναι 313. Τιμωρείται η μόνη συμμετοχή."],
    "pk-189":["pair","Το 189 απαιτεί συγκεντρωμένο πλήθος με ΕΝΩΜΕΝΕΣ ΔΥΝΑΜΕΙΣ. Δεν είναι γενική διάταξη για φασαρία."],
    "pk-309":["pair","309 ≠ 308: αρκεί ότι ο τρόπος ΜΠΟΡΟΥΣΕ να προκαλέσει κίνδυνο ζωής ή βαριά. Χωρίς χρηματική, χωρίς παραγράφους."],
    "pk-309-2021":["pair","309 ≠ 308: αρκεί ότι ο τρόπος ΜΠΟΡΟΥΣΕ να προκαλέσει κίνδυνο ζωής ή βαριά. Χωρίς χρηματική, χωρίς παραγράφους."],
    "pk-310":["pair","310: κάθειρξη ΜΟΝΟ αν ΕΠΕΔΙΩΚΕ τη βαριά. Η κρίση του δόλου αλλάζει το αυτόφωρο."],
    "pk-310-2021":["pair","310: κάθειρξη ΜΟΝΟ αν ΕΠΕΔΙΩΚΕ τη βαριά. Η κρίση του δόλου αλλάζει το αυτόφωρο."],
    "pk-312-2024":["pair","312 ≠ ν.3500 ά.6. ΔΥΟ παράγραφοι· δεν υπάρχει «ενώπιον ανηλίκου», έφυγε η αναφορά σε σύζυγο/σύντροφο."],
    "pk-315a":["pair","315Α αλλάζει ΕΠΙΜΕΤΡΗΣΗ, όχι καθεστώς δίωξης. Καλύπτει 308–311 — ΟΧΙ εξύβριση. Φτύσιμο σε συνάδελφο θέλει δική του έγκληση."],
    "pk-361":["pair","Εξύβριση: κατ' έγκληση, και «με έργο» (φτύσιμο). Μην τη μπερδεύεις με σωματική βλάβη."],
    "pk-361-2024":["pair","Εξύβριση: κατ' έγκληση, και «με έργο» (φτύσιμο). Μην τη μπερδεύεις με σωματική βλάβη."],
    "pk-363":["dark","Απαιτεί ΕΝΩΠΙΟΝ ΤΡΙΤΟΥ και ΕΝ ΓΝΩΣΕΙ ψευδές. Η αναφορά στην αστυνομία δεν είναι «ενώπιον τρίτου». Το 362 καταργήθηκε."],
    "pk-368":["pair","Έγκληση για 361/363/365. Χωρίς αυτή δεν γίνεται σύλληψη — αλλά δεν αρκεί μόνη."],
    "pk-114":["pair","Προθεσμία έγκλησης = 114. Το 117 είναι ΑΝΑΚΛΗΣΗ."],
    "pk-114-v":["pair","Προθεσμία έγκλησης = 114. Το 117 είναι ΑΝΑΚΛΗΣΗ."],
    "pk-117":["pair","117 = ανάκληση έγκλησης. Η τρίμηνη προθεσμία είναι στο 114."],
    "kpd-275":["doubt","Η έγκληση (και προφορικά) είναι ΑΝΑΓΚΑΙΑ ΟΧΙ ΙΚΑΝΗ για σύλληψη. Μην το κλείνεις μόνος σου."],
    "kpd-275-2":["doubt","Η έγκληση (και προφορικά) είναι ΑΝΑΓΚΑΙΑ ΟΧΙ ΙΚΑΝΗ για σύλληψη. Μην το κλείνεις μόνος σου."],
    "kpd-242":["doubt","Το αυτόφωρο λήγει όταν περάσει ΟΛΗ Η ΕΠΟΜΕΝΗ ΗΜΕΡΑ — όχι «48 ώρες»."],
    "kpd-256":["pair","Νύχτα για έρευνα: 20:00–06:00 χειμώνα / 21:00–05:00 καλοκαίρι. ΔΕΝ ταυτίζεται με ώρες κοινής ησυχίας."],
    "pk-57-2024":["new","Οι ημερήσιες μονάδες ΚΑΤΑΡΓΗΘΗΚΑΝ. Όπου ειδικός νόμος γράφει μονάδες χωρίς ρητό εύρος, ΔΕΝ ανακοινώνεις ευρώ."],
    "pk-57-v2024":["new","Οι ημερήσιες μονάδες ΚΑΤΑΡΓΗΘΗΚΑΝ. Όπου ειδικός νόμος γράφει μονάδες χωρίς ρητό εύρος, ΔΕΝ ανακοινώνεις ευρώ."],
    "pk-52-2024":["new","Κάθειρξη 5–20 έτη. Το παλιό «δεκαπέντε» δεν ισχύει."],
    "pk-52-v2024":["new","Κάθειρξη 5–20 έτη. Το παλιό «δεκαπέντε» δεν ισχύει."],
    "n4637-10":["doubt","Ησυχία: έως 5 μήνες Η χρηματική. Ο νόμος γράφει μονάδες που καταργήθηκαν — ΜΗ ΔΙΝΕΙΣ ΠΟΣΟ ΣΕ ΕΥΡΩ."],
    "n4055-37":["pair","Ηχοστάθμη ≠ ησυχία: έως 1 έτος ΚΑΙ ≥5.000 ευρώ, ΥΠΟΧΡΕΩΤΙΚΟ αυτόφωρο."],
    "n4055-37-3":["pair","Ηχοστάθμη ≠ ησυχία: έως 1 έτος ΚΑΙ ≥5.000 ευρώ, ΥΠΟΧΡΕΩΤΙΚΟ αυτόφωρο."],
    "a5-3010-4":["dark","Τα 100/80 dB(A) είναι ΜΕΣΑ. ΕΞΩ ισχύει ο Πίνακας Ι στα όρια του οικοπέδου. Το φύλλο το ΣΥΝΥΠΟΓΡΑΦΕΙ το πλήρωμα."],
    "ad3-1996":["pair","Θερινή 15:00–17:30 & 23:00–07:00· χειμερινή 15:30–17:30 & 22:00–07:30. Δρόμοι/πλατείες και μπάλα σε κοινόχρηστο: ΟΛΟ ΤΟ 24ΩΡΟ."],
    "n4249-57":["dark","Σφράγιση 10 ημερών = ΑΣΤΥΝΟΜΙΚΗ ΑΡΧΗ, υποχρεωτικά, ΑΥΘΗΜΕΡΟΝ στον δήμο. Μετρώνται ΠΑΡΑΒΑΣΕΙΣ, όχι έλεγχοι."],
    "n4442-15":["pair","Έλλειψη γνωστοποίησης ΔΕΝ επιφέρει αυτοτελή ποινική κύρωση. Άδεια μουσικής όχι από 7.12.2016 — η ΑΔΕΙΑ ΠΑΡΑΤΑΣΗΣ απαιτείται."],
    "n4442-34":["doubt","Η προθεσμία της ά.227 δεν έχει επαληθευτεί. Λες ΟΤΙ υπάρχει ένδικο, όχι πόσες ημέρες."],
    "n4442-15-34":["pair","Έλλειψη γνωστοποίησης ΔΕΝ επιφέρει αυτοτελή ποινική κύρωση. Αρμόδιος ο ΔΗΜΑΡΧΟΣ· η προθεσμία της ά.227 δεν έχει επαληθευτεί."],
    "kya16228-14":["dark","Η «ΠΡΟΣΑΥΞΗΣΗ 3» υπάρχει μόνο στον τύπο, δεν ορίζεται. Μην την επινοείς. Μπαρ/καφετέρια μετριέται με ΚΑΘΗΜΕΝΟΥΣ."],
    "kya-16228-14":["dark","Η «ΠΡΟΣΑΥΞΗΣΗ 3» υπάρχει μόνο στον τύπο, δεν ορίζεται. Μην την επινοείς. Μπαρ/καφετέρια μετριέται με ΚΑΘΗΜΕΝΟΥΣ."],
    "kya80727":["dark","Το ΑΚΡΙΒΩΣ 100 τ.μ. δεν καλύπτεται ρητά. Η επιφάνεια αποδεικνύεται από έγγραφο δημόσιας αρχής."],
    "kya-80727-2019":["dark","Το ΑΚΡΙΒΩΣ 100 τ.μ. δεν καλύπτεται ρητά. Η επιφάνεια αποδεικνύεται από έγγραφο δημόσιας αρχής."],
    "n4633-16":["pair","Νάιλον/σκέπαστρο: ΕΣΩΤΕΡΙΚΟΣ για κάπνισμα, ΕΞΩΤΕΡΙΚΟΣ για μουσική. Δύο νόμοι, αντίθετος χαρακτηρισμός."],
    "n2121-65a":["dark","Καλύπτεται και η ΝΟΜΙΜΗ οικιακή συνδρομή καθ' υπέρβαση. Υποτροπή εντός του ΑΥΤΟΥ ΟΙΚΟΝΟΜΙΚΟΥ ΕΤΟΥΣ."],
    "kya358834":["pair","Πνευματική: 10 ΗΜΕΡΟΛΟΓΙΑΚΕΣ. Ζώα 10 ΕΡΓΑΣΙΜΕΣ, κάπνισμα 15 ημέρες. Μην τα μπερδεύεις."],
    "kya-358834-2025":["pair","Πνευματική: 10 ΗΜΕΡΟΛΟΓΙΑΚΕΣ. Ζώα 10 ΕΡΓΑΣΙΜΕΣ, κάπνισμα 15 ημέρες. Μην τα μπερδεύεις."],
    "n4830-34":["doubt","Ά.34§5: δεν προσδιορίζεται ποιο σκέλος της §2 για ν.2017/1992. Μην χαρακτηρίζεις βαθμό μόνος σου."],
    "n4830-35":["pair","Ά.35 = ΔΙΟΙΚΗΤΙΚΑ. Ά.34 = ποινικές. Η ΕΛΑΣ βεβαιώνει τα διοικητικά (ά.3§6)."],
    "n5143-48":["new","Αντιρρήσεις ζώων: 10 ΕΡΓΑΣΙΜΕΣ (όχι 5). Μείωση 70%/50% μόνο με άρση εντός 10 εργάσιμων."],
    "n4830-33":["dark","ΠΡΟΣΩΡΙΝΗ αφαίρεση από το πλήρωμα μόνο σε ΕΞΑΙΡΕΤΙΚΕΣ. Οριστική από εισαγγελέα — για ά.24§1β υποχρεωτικά οριστική."],
    "n4830-24":["pair","Απλή βλάβη ζώου → ≥1 έτος. Βαριά/επικίνδυνη → κάθειρξη. Η θανάτωση ΑΠΟΡΡΟΦΑ τις επιμέρους πράξεις."],
    "n4830-9":["dark","Αδέσποτο χωρίς σήμανση → αστικά ο ΔΗΜΟΣ. Με καταχώριση → ο καταχωρημένος. Μη ποινική δίωξη δήμου ≠ μη αστική ευθύνη."],
    "n4830-15":["dark","Ο κανονισμός για τον ΑΡΙΘΜΟ ζώων ισχύει 12 ΜΗΝΕΣ μετά την ψήφιση. Έλεγξε πότε ψηφίστηκε."],
    "n4830-10":["dark","Η επιτροπή κρίνει επικινδυνότητα ΟΠΟΙΟΥΔΗΠΟΤΕ ζώου, αλλά ΕΥΘΑΝΑΣΙΑ ΜΟΝΟ αδέσποτου."],
    "n4830-37":["dark","Νεκρό ζώο: ενημέρωση δήμου/κτηνιάτρου ΠΡΙΝ ταφή. Αλλιώς η παράβαση χάνεται."],
    "n4830-25":["dark","Ανώνυμη καταγγελία διερευνάται ΜΟΝΟ με συγκεκριμένα στοιχεία/επαρκή βάση. Η κρίση αιτιολογείται και καταγράφεται."],
    "n4830-19":["pair","Μη οργανωμένη + θάλασσα: επιτρέπεται, εκτός θάλασσας ΠΑΝΤΑ λουρί. Οργανωμένη: μόνο βοήθειας/θεραπείας ή με ένδειξη. Γαλάζια σημαία: απαγορεύεται."],
    "n3500":["new","Ά.21§2: ενημέρωση θύματος και φορέων ΠΑΝΤΑ και ΑΜΕΛΛΗΤΙ — το «εφόσον το ζητήσει» ΔΙΑΓΡΑΦΗΚΕ."],
    "n5172":["new","Ά.18§4: παραβίαση όρου = πλημμέλημα, αυτόφωρο δυνατό, ΑΜΕΛΛΗΤΙ ενημέρωση θύματος. Η προσφυγή 10 ημερών ΔΕΝ αναστέλλει."],
    "pk-330-2025":["new","ΠΚ 330: ΤΡΕΙΣ παράγραφοι. Η §3 (καταναγκασμός σε γάμο/σύμφωνο) είναι νέα: ≥2 έτη ΚΑΙ χρηματική."],
    "pk-311":["dark","Μία διάταξη, δύο εδάφια, ΧΩΡΙΣ παραγράφους. Το «311 παρ.1» είναι λάθος."],
    "n4495-46":["dark","Διακόπτεις ΧΩΡΙΣ ΑΛΛΗ ΕΙΔΟΠΟΙΗΣΗ μόλις λάβεις πράξη + πόρισμα, και παρακολουθείς. Δεν περιμένεις οδηγίες."],
    "n4495-94":["doubt","Το καθεστώς δίωξης της §8 δεν έχει επαληθευτεί. Μην λες «αυτεπάγγελτα» στον εμπλεκόμενο."],
    "n4495-92":["pair","Η έκθεση αφορά ΤΟ ΑΥΘΑΙΡΕΤΟ, όχι τον ιδιοκτήτη. Ενδικοφανής 30 ημέρες, ανατρεπτική."],
    "n4264-30":["new","Στους ελέγχους υπαίθριου έχεις καθήκοντα ΕΙΔΙΚΟΥ ΑΝΑΚΡΙΤΙΚΟΥ ΥΠΑΛΛΗΛΟΥ. Οι Τελωνειακές Αρχές αφαιρέθηκαν."],
    "n4264-31":["pair","Χωρίς άδεια υπαίθριου = ΠΛΗΜΜΕΛΗΜΑ (≥6 μήνες). Αντίθετα με την άδεια ΕΡΓΑΣΙΑΣ σε ΚΥΕ."],
    "n4264-32":["dark","§8: δεν επιβάλλεις κυρώσεις αν έχουν ήδη επιβληθεί για την ίδια παράβαση με άλλο νόμο. Έλεγξε πρώτα."],
    "n4264-33":["doubt","Το ά.34 (ένδικο/προθεσμία) δεν έχει διαβαστεί. Μην δίνεις νούμερο."],
    "n4403-53":["new","Καντίνες: δίωρο, μία φορά/ημέρα, θεωρημένα φύλλα παρουσίας, ≥150 μ. από ομοειδή. Υποτροπή <1 έτους → διπλασιασμός."],
    "n3169-3":["dark","ΟΧΙ ακινητοποίηση σε ανήλικο (εκτός μοναδικό μέσο για επικείμενο θάνατο) και ΟΧΙ σε φυγή από έλεγχο. Ψεύτικο όπλο = ένοπλη επίθεση."],
    "pd141-74":["dark","Προστατευτική φύλαξη παιδιών/μεθυσμένων ΜΕΧΡΙ παραλαβής — δεν είναι σύλληψη. Οι οικείοι με μέριμνά μας."],
    "pd141-96":["dark","Έρευνα σε κατοικία ΜΟΝΟ με ΡΗΤΗ συναίνεση. Σωματική ΑΜΕΣΩΣ ΜΕΤΑ τη σύλληψη. Γυναίκα από γυναίκα."],
    "pd254-2004":["dark","Δήλωση ιδιότητας/ταυτότητας/υπηρεσίας είναι ΥΠΟΧΡΕΩΣΗ. Δέσμευση ΜΟΝΟΝ όταν αντιδρά βίαια ή είναι ύποπτος φυγής."],
    "diatagi-2024":["dark","Το ΕΝΤΥΠΟ ΔΟΜΩΝ είναι ΑΛΛΟ από το έγγραφο δικαιωμάτων και η διαταγή το απαιτεί. Γράφονται και τα «ΔΕΝ ΔΕΧΤΗΚΕ»."],
    "diatagi-5-4-2024":["dark","Το ΕΝΤΥΠΟ ΔΟΜΩΝ είναι ΑΛΛΟ από το έγγραφο δικαιωμάτων και η διαταγή το απαιτεί. Γράφονται και τα «ΔΕΝ ΔΕΧΤΗΚΕ»."],
    "n5344-14a":["new","Εκπαιδευτικοί: για πλημμέλημα κατά την άσκηση καθηκόντων ΔΕΝ εφαρμόζονται 275 και 417–426."],
    "kpd-99b":["dark","Ανήλικος: ενημερώνεται ο ασκών γονική μέριμνα, ΕΚΤΟΣ αν αντιβαίνει στο συμφέρον του."],
    "ak-1532":["dark","ΔΕΝ απομακρύνεις παιδί μόνος σου. Σε εξαιρετικά επείγοντα διατάσσει ο ΕΙΣΑΓΓΕΛΕΑΣ."],
    "ak-924":["pair","ΑΚ 924 = αντικειμενική ευθύνη κατόχου. Εξαίρεση μόνο επάγγελμα/φύλαξη κατοικίας/διατροφή, βάρος στον κάτοχο."],
    "n5369-59":["doubt","ΜΟΝΟΠΗΓΗ. Δεν εφαρμόζεται αυτόφωρο κατά αστυνομικού — δεν έχει επαληθευτεί από πρωτογενές."],
    "pk-323b":["doubt","Νέο άρθρο, ΜΟΝΟΠΗΓΗ. Δεν μπαίνει σε κάρτα μέχρι δεύτερη πηγή."],
    "n5314-721":["pair","Ποινική απαλλαγή δήμου ≠ αστική ευθύνη. Δεν καλύπτει κακοποίηση, ευζωία, διοικητικές ή αστικές κυρώσεις."],
    "n4478":["doubt","Ο ν.4478/2017 δεν έχει επαληθευτεί εδώ. Χρησιμοποίησε το επίσημο έντυπο δικαιωμάτων της Υπηρεσίας."],
    "n4139":["doubt","Τα ναρκωτικά δεν είναι κατηγορία του Α.Τ. — τυχαίο εύρημα. Πρώτη επέμβαση και ενημέρωση, όχι χαρακτηρισμός."],
    "n2168":["dark","«Όπλο» περιλαμβάνει και spray, μαχαίρια εκτός δικαιολογημένης κατοχής, γροθιές/ρόπαλα/νουτσάκο/στιλέτα."],
    "kok-5209":["pair","Ο ΚΟΚ έχει χωριστή εφαρμογή. Μην βεβαιώνεις τροχαία από εδώ — άνοιξε το «ΚΟΚ Τσέπης»."]
  };

  var LM=null, CM=null;
  function maps(){
    if(LM) return;
    LM={}; (window.MNIM_LEGAL||[]).forEach(function(l){ if(l&&l.id) LM[l.id]=l; });
    CM={}; (window.MNIM_CARDS||[]).forEach(function(c){ if(c&&c.id) CM[c.id]=c; });
  }
  function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(m){
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]; }); }
  function money(a){
    if(a==null) return null;
    var f=function(n){ return Number(n).toLocaleString("el-GR"); };
    if(typeof a==="number") return f(a)+" €";
    if(Array.isArray(a)) return a.map(f).join(" / ")+" €";
    if(a.min!=null&&a.max!=null) return f(a.min)+"–"+f(a.max)+" €";
    if(a.min!=null) return "≥ "+f(a.min)+" €";
    if(a.max!=null) return "≤ "+f(a.max)+" €";
    if(a.kapnistis!=null) return f(a.kapnistis)+" / "+f(a.ypeythynos)+" €";
    return null;
  }
  function dl(d){
    if(!d||d.n==null) return null;
    var u=d.eidos==="μήνες"?(d.n===1?"μήνα":"μήνες"):(d.n===1?"ημέρα":"ημέρες");
    var q=d.eidos==="εργάσιμες"?" ΕΡΓΑΣΙΜΕΣ":(d.eidos==="ημερολογιακές"?" ΗΜΕΡΟΛΟΓΙΑΚΕΣ":"");
    return d.n+" "+u+q+(d.from?" από "+d.from:"");
  }
  function watch(c){
    var out=[],seen={};
    function add(t,x,lid){ var k=t+"|"+x; if(seen[k])return; seen[k]=1; out.push({type:t,text:x,lid:lid||null}); }
    (c.legal||[]).forEach(function(lid){ var t=TRAP[lid]; if(t) add(t[0],t[1],lid); });
    (c.warns||[]).forEach(function(w){ if(w&&w.text) add(w.type==="dont"?"dark":"doubt",w.text,null); });
    (c.legal||[]).forEach(function(lid){
      var l=LM[lid]; if(!l) return;
      if(l.verified&&l.verified>="2026-11-01") add("new","Πρόσφατη επαλήθευση/τροποποίηση ("+l.verified+"). Εφάρμοσε την ΙΣΧΥΟΥΣΑ μορφή.",lid);
      if(l.status!=="verified"||!l.verbatim) add("doubt","Το «"+(l.art||lid)+"» δεν έχει αυτούσιο/πλήρη επαλήθευση. Μην ανακοινώσεις ποσό ή προθεσμία από αυτό.",lid);
    });
    if(!out.length&&c.key&&c.key.text) add(c.key.type==="dont"?"dark":"doubt",c.key.text,null);
    out=out.filter(function(x){return x.type!=="new"});
    out.sort(function(a,b){ return RANK[a.type]-RANK[b.type]; });
    return out.slice(0,2);
  }
  function linked(tbl,c){
    var ids=c.legal||[], r=[];
    (window[tbl]||[]).forEach(function(x){ if(x.legal&&ids.indexOf(x.legal)>-1) r.push(x); });
    return r;
  }
  function severity(c){
    var p=linked("MNIM_POINES",c);
    for(var i=0;i<p.length;i++){ if(/ΚΑΚΟΥΡΓΗΜΑ/.test(p[i].eidos||"")) return "#e5484d"; }
    var r=c.regime||[];
    if(r.indexOf("autep")>-1) return "#f97316";
    if(r.indexOf("egklisi")>-1) return "#f5a524";
    if(r.indexOf("prostimo")>-1) return "#eab308";
    return "#2d4270";
  }
  function shortArt(s){
    if(!s) return "";
    var r=s.replace(/^.*?(?:άρθρο|\u03AC\u03C1\u03B8\u03C1\u03BF|\u03AC\.|α\.|art\.?)\s*/i,"").replace(/\s+/g," ").trim();
    return r || s;
  }
  function artLine(c){
    var a=(c.legal||[]).map(function(id){ return LM[id]?shortArt(LM[id].art):null; }).filter(Boolean);
    return a.slice(0,3).join(" · ");
  }
  function pins(){ try{ return JSON.parse(localStorage.getItem("mnim_pins")||"[]"); }catch(e){ return []; } }
  function setPins(p){ try{ localStorage.setItem("mnim_pins",JSON.stringify(p)); }catch(e){} }

  var CSS=[
    ".card .vchip{display:none!important}",
    ".phase,.step,.cbx,#resetChk{display:none!important}",
    ".mnc{position:relative;display:flex;gap:12px;align-items:flex-start;padding:15px 16px;margin-bottom:11px;",
    "border-radius:14px;border:1px solid var(--line);border-left:6px solid var(--mnc-cat,#2d4270);",
    "background:linear-gradient(180deg,var(--surface),var(--surface2));overflow:hidden;transition:border-color .15s,transform .15s}",
    ".mnc:active{transform:scale(.995)}",
    ".mnc .sev{position:absolute;top:0;left:0;width:100%;height:4px;opacity:.75}",
    ".mnc .cnt{flex:1;min-width:0;margin-top:3px}",
    ".mnc .nm{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:1rem;font-weight:700;line-height:1.4;overflow-wrap:anywhere}",
    ".mnc .bd{display:inline-block;font-size:.62rem;font-weight:800;letter-spacing:.06em;padding:2px 9px;border-radius:20px;text-transform:uppercase}",
    ".mnc .bd.autep{color:#ffd7d9;background:rgba(229,72,77,.2)}",
    ".mnc .bd.egklisi{color:#ffd9b8;background:rgba(249,115,22,.18)}",
    ".mnc .bd.prostimo{color:#fff3c4;background:rgba(234,179,8,.18)}",
    ".mnc .bd.warn{color:var(--amber);background:rgba(245,165,36,.16)}",
    ".mnc .art{font-size:.76rem;color:var(--mute);margin-top:3px;font-weight:600}",
    ".mnc .det{display:flex;flex-wrap:wrap;gap:5px 16px;margin-top:8px;font-size:.86rem;align-items:center}",
    ".mnc .det .fine{font-weight:800;color:#ff8a8e}",
    ".mnc .det .pen{font-weight:700;color:var(--cyan)}",
    ".mnc .det .ms{font-weight:700;color:var(--violet)}",
    ".mnc .tg{background:none;border:0;color:var(--cyan);font:inherit;font-size:.78rem;font-weight:700;",
    "cursor:pointer;padding:8px 0 2px;margin-top:6px;display:inline-flex;align-items:center;gap:5px;min-height:36px}",
    ".mnc .tg:active{opacity:.7}",
    ".mnc .exp{display:none;margin-top:10px;padding:13px 14px;border-radius:12px;",
    "background:rgba(255,255,255,.045);border-left:4px solid var(--cyan)}",
    ".mnc.open .exp{display:block}",
    ".mnc .fav{flex:0 0 auto;background:none;border:0;font-size:24px;line-height:1;cursor:pointer;",
    "padding:2px 4px;opacity:.28;color:var(--amber);min-width:40px;min-height:40px}",
    ".mnc .fav.on{opacity:1}",
    ".mnc .fav:active{transform:scale(1.25)}",
    ".mnk{margin:0 0 11px;padding-left:10px;border-left:3px solid var(--green)}",
    ".mnk.dont{border-left-color:var(--red)}",
    ".mnk b{display:block;font-size:.6rem;letter-spacing:.14em;color:var(--green);margin-bottom:3px}",
    ".mnk.dont b{color:var(--red)}",
    ".mnk p{margin:0;font-size:.94rem;line-height:1.45;font-weight:600}",
    ".mnw{margin:0 0 10px;padding:10px 12px;border-radius:10px;background:rgba(245,165,36,.09);border:1px solid rgba(245,165,36,.28)}",
    ".mnw .t{display:inline-block;font-size:.58rem;font-weight:800;letter-spacing:.12em;border-radius:999px;padding:2px 8px;border:1px solid;margin-bottom:6px}",
    ".mnw .t.dark{color:var(--red);border-color:var(--red)}",
    ".mnw .t.new{color:var(--cyan);border-color:var(--cyan)}",
    ".mnw .t.doubt{color:var(--violet);border-color:var(--violet)}",
    ".mnw .t.pair{color:var(--amber);border-color:var(--amber)}",
    ".mnw p{margin:0;font-size:.9rem;line-height:1.5}",
    ".mnp{margin:0 0 10px;font-size:.88rem;line-height:1.55;color:var(--dim)}",
    ".mnp em{display:block;font-style:normal;font-size:.6rem;letter-spacing:.12em;color:var(--mute);margin-bottom:3px}",
    ".mnl{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}",
    ".mnl button{background:var(--overlay);border:1px solid var(--line2);color:var(--cyan);border-radius:8px;",
    "padding:7px 10px;font:inherit;font-size:.74rem;font-weight:700;cursor:pointer;min-height:36px}",
    ".mnl button:active{transform:scale(.97)}",
    ".mnm{font-size:.7rem;color:var(--mute);margin-top:4px}",
    ".mx-ref{display:inline-block;font-size:.72rem;font-weight:800;color:var(--mute);margin-right:4px}",
    ".mx-desc{font-size:.92rem;line-height:1.5;color:var(--dim);margin-bottom:12px}",
    ".mx-watch{margin-bottom:12px}",
    ".mx-wi{padding:8px 11px;margin-bottom:6px;border-radius:9px;background:rgba(245,165,36,.08);border-left:3px solid var(--amber);font-size:.88rem;line-height:1.45}",
    ".mx-wt{display:inline-block;font-size:.58rem;font-weight:800;letter-spacing:.1em;border-radius:999px;padding:2px 7px;border:1px solid;margin-right:6px;vertical-align:.05em}",
    ".mx-wt.dark{color:var(--red);border-color:var(--red)} .mx-wt.new{color:var(--cyan);border-color:var(--cyan)} .mx-wt.doubt{color:var(--violet);border-color:var(--violet)} .mx-wt.pair{color:var(--amber);border-color:var(--amber)}",
    ".mx-act{margin-bottom:12px}",
    ".mx-ai{display:flex;gap:10px;align-items:baseline;padding:10px 12px;margin-bottom:6px;border-radius:10px;border:1px solid var(--line2);background:var(--surface)}",
    ".mx-ai b{flex:0 0 auto;min-width:72px;font-size:.62rem;letter-spacing:.1em;color:var(--mute)}",
    ".mx-ai span{font-size:.94rem;line-height:1.4;font-weight:600}",
    ".mx-ai.do{border-left:4px solid var(--green)} .mx-ai.do b{color:var(--green)}",
    ".mx-ai.dont{border-left:4px solid var(--red)} .mx-ai.dont b{color:var(--red)}",
    ".mx-ai.fine{border-left:4px solid var(--amber)} .mx-ai.fine b{color:var(--amber)} .mx-ai.fine span{font-weight:800;color:var(--amber)}",
    ".mx-ai.pen{border-left:4px solid var(--cyan)} .mx-ai.pen b{color:var(--cyan)} .mx-ai.pen span{font-weight:800;color:var(--cyan)}",
    ".mx-ai.measure{border-left:4px solid var(--violet)} .mx-ai.measure b{color:var(--violet)}",
    ".mx-rep{margin-bottom:12px;padding:10px 12px;border-radius:10px;background:rgba(47,111,237,.07);border:1px solid rgba(47,111,237,.25)}",
    ".mx-rep b{display:block;font-size:.62rem;letter-spacing:.12em;color:var(--blue);margin-bottom:6px}",
    ".mx-rep ul{margin:0;padding-left:18px} .mx-rep li{font-size:.86rem;line-height:1.45;margin-bottom:3px;color:var(--dim)}",
    ".mx-arts{margin-bottom:10px}",
    ".mx-art{border:1px solid var(--line);border-radius:10px;margin-bottom:6px;overflow:hidden}",
    ".mx-art summary{padding:10px 12px;font-size:.84rem;font-weight:700;cursor:pointer;list-style:none;display:flex;align-items:center;gap:6px;flex-wrap:wrap}",
    ".mx-art summary::-webkit-details-marker{display:none}",
    ".mx-art summary::before{content:'>';color:var(--mute);font-size:.75rem;font-weight:800;transition:transform .15s;display:inline-block}",
    ".mx-art[open] summary::before{transform:rotate(90deg)}",
    ".mx-ok{font-size:.56rem;font-weight:800;letter-spacing:.08em;color:var(--green);border:1px solid var(--green);border-radius:999px;padding:1px 6px;margin-left:auto}",
    ".mx-br{font-size:.56rem;font-weight:800;letter-spacing:.08em;color:var(--cyan);border:1px solid var(--cyan);border-radius:999px;padding:1px 6px;margin-left:auto}",
    ".mx-pend{font-size:.56rem;font-weight:800;letter-spacing:.08em;color:var(--violet);border:1px solid var(--violet);border-radius:999px;padding:1px 6px;margin-left:auto}",
    ".mx-abody{padding:0 12px 12px}",
    ".mx-plain{font-size:.86rem;line-height:1.5;color:var(--dim);margin:0 0 8px}",
    ".mx-verb{font-size:.82rem;line-height:1.55;white-space:pre-wrap;word-break:break-word;background:var(--paper,#f3e8d6);color:#1b1710;padding:10px 12px;border-radius:8px;border-left:3px solid var(--amber);margin:0 0 8px;font-family:Georgia,'Noto Serif',serif}",
    ".mx-noverb{font-size:.82rem;color:var(--violet);margin:0 0 8px}",
    ".mx-src{font-size:.72rem;color:var(--mute);margin:0 0 6px}",
    ".mx-link{display:inline-block;font-size:.78rem;font-weight:700;color:var(--cyan);text-decoration:none;border:1px solid var(--line2);border-radius:8px;padding:5px 10px}",
    ".mx-link:active{transform:scale(.97)}",
    ".mx-chips{display:flex;flex-wrap:wrap;gap:5px;margin-top:5px}",
    ".mx-chip{font-size:.66rem;font-weight:700;letter-spacing:.03em;color:var(--cyan);border:1px solid rgba(34,211,238,.4);background:rgba(34,211,238,.1);border-radius:999px;padding:2px 8px}"
  ].join("");

  function inject(){
    if(document.getElementById("mn-cards-css")) return;
    var s=document.createElement("style"); s.id="mn-cards-css"; s.textContent=CSS;
    document.head.appendChild(s);
  }

  function expandHTML(c){
    var h="";
    var f=linked("MNIM_FINES",c)[0], p=linked("MNIM_POINES",c)[0];
    var plain=(c.legal||[]).map(function(id){return LM[id];}).filter(function(l){return l&&l.plain;});
    var ref=(c.legal||[]).map(function(id){return LM[id]?shortArt(LM[id].art):null;}).filter(Boolean).slice(0,3).join(", ");
    var desc=c.teaser||"";
    if(ref||desc) h+='<div class="mx-desc">'+(ref?'<span class="mx-ref">'+esc(ref)+'</span> ':'')+esc(desc)+'</div>';
    var w=watch(c);
    if(w.length){ h+='<div class="mx-watch">'; w.forEach(function(pt){ h+='<div class="mx-wi"><span class="mx-wt '+pt.type+'">'+LABEL[pt.type]+'</span>'+esc(pt.text)+'</div>'; }); h+='</div>'; }
    var acts=[];
    if(c.key&&c.key.text) acts.push({k:c.key.type==="dont"?"ΜΗΝ":"ΚΑΝΕ",t:c.key.text,cls:c.key.type==="dont"?"dont":"do"});
    if(f){ var m=money(f.amountEuro),d=dl(f.deadline); acts.push({k:"ΠΡΟΣΤΙΜΟ",t:(m||"ποσό μη επαληθευμένο")+(f.per?" ανά "+f.per:"")+(d?" · αντιρρήσεις "+d:"")+(f.remedy?" · "+f.remedy:""),cls:"fine"}); if(f.adminMeasure) acts.push({k:"ΜΕΤΡΟ",t:f.adminMeasure,cls:"measure"}); }
    if(p){ acts.push({k:"ΠΟΙΝΗ",t:(p.filakisi||"—")+(p.dioxi?" · δίωξη "+p.dioxi:""),cls:"pen"}); if(p.adminMeasure) acts.push({k:"ΜΕΤΡΟ",t:p.adminMeasure,cls:"measure"}); }
    if(acts.length){ h+='<div class="mx-act">'; acts.forEach(function(a){ h+='<div class="mx-ai '+a.cls+'"><b>'+esc(a.k)+'</b><span>'+esc(a.t)+'</span></div>'; }); h+='</div>'; }
    var rep=[];
    if(c.regime&&c.regime.indexOf("egklisi")>-1) rep.push("έγκληση παθόντος (και προφορικά) στην έκθεση");
    if(f||p) rep.push("ώρα/τόπος τέλεσης, στοιχεία εμπλεκομένων, μάρτυρες");
    if(p&&/κάθειρξη|κακούργημα/i.test(p.filakisi||"")) rep.push("αναφορά εισαγγελέα — κακούργημα, όχι αυτόφωρο");
    if(f&&f.adminMeasure&&/σφράγ/i.test(f.adminMeasure)) rep.push("αυθημερόν κοινοποίηση σφράγισης στον δήμο");
    if(rep.length) h+='<div class="mx-rep"><b>ΣΤΗΝ ΑΝΑΦΟΡΑ</b><ul>'+rep.map(function(x){return "<li>"+esc(x)+"</li>";}).join("")+'</ul></div>';
    var arts=(c.legal||[]).map(function(id){return LM[id];}).filter(Boolean);
    if(arts.length){ h+='<div class="mx-arts">'; arts.forEach(function(l,idx){
      var ok=l.status==="verified"&&l.verbatim&&l.verified;
      var tag=ok?'<em class="mx-ok">ΑΥΤΟΥΣΙΟ</em>':(l.status==="bridge"?'<em class="mx-br">ΓΕΦΥΡΑ</em>':'<em class="mx-pend">ΕΚΚΡΕΜΕΙ</em>');
      h+='<details class="mx-art"><summary>'+esc(l.art)+' — '+esc(l.title)+tag+'</summary><div class="mx-abody">';
      if(l.plain) h+='<p class="mx-plain">'+esc(l.plain)+'</p>';
      if(l.verbatim) h+='<pre class="mx-verb">'+esc(l.verbatim)+'</pre>';
      else h+='<p class="mx-noverb">Δεν υπάρχει αυτούσιο κείμενο — η διάταξη δεν έχει διαβαστεί ολόκληρη.</p>';
      h+='<p class="mx-src">Πηγή: '+esc(l.source||"—")+(l.verified?' · επαλήθευση '+esc(l.verified):'')+'</p>';
      if(l.url) h+='<a class="mx-link" href="'+esc(l.url)+'" target="_blank" rel="noopener">Επίσημη πηγή</a>';
      h+='</div></details>'; }); h+='</div>'; }
    h+='<div class="mnm">Επαλήθευση κάρτας: '+(c.verified?esc(c.verified):"ΜΗ ΕΠΑΛΗΘΕΥΜΕΝΟ")+' · Δεδομένα: '+esc((window.MNIM_META||{}).dataVersion||"—")+'</div>';
    return h;
  }

  function build(n,c){
    var regs=(c.regime||[]).map(function(r){ return '<span class="bd '+esc(r)+'">'+(REG[r]||r)+'</span>'; }).join("");
    var w=watch(c);
    if(w.length) regs+='<span class="bd warn">ΠΡΟΣΟΧΗ '+w.length+'</span>';
    var f=linked("MNIM_FINES",c)[0], p=linked("MNIM_POINES",c)[0];
    var det="";
    if(f){ var m=money(f.amountEuro); if(m) det+='<span class="fine">'+esc(m)+(f.per?" / "+esc(f.per):"")+'</span>'; }
    if(p&&p.filakisi) det+='<span class="pen">'+esc(p.filakisi)+'</span>';
    var ms=(f&&f.adminMeasure)||(p&&p.adminMeasure);
    if(ms) det+='<span class="ms">'+esc(String(ms).split(".")[0].slice(0,64))+'</span>';
    var art=artLine(c);
    var on=pins().indexOf(c.id)>-1;

    n.className="mnc";
    n.style.setProperty("--mnc-cat",CAT[c.cat]||"#2d4270");
    n.removeAttribute("data-card");
    n.setAttribute("data-mnc",c.id);
    n.setAttribute("tabindex","0");
    n.setAttribute("role","button");
    n.setAttribute("aria-expanded","false");
    n.setAttribute("aria-label",c.title);
    n.innerHTML='<span class="sev" style="background:'+severity(c)+'"></span>'+
      '<div class="cnt"><div class="nm">'+esc(c.title)+regs+'</div>'+
      (art?'<div class="mx-chips">'+art.split(/\s*·\s*/).map(function(a){return '<span class="mx-chip">'+esc(a)+'</span>';}).join("")+'</div>':'')+
      (det?'<div class="det">'+det+'</div>':'')+
      '<button class="tg" type="button">'+(n.classList.contains("open")?"Λιγότερα":"Λεπτομέρειες")+'</button>'+
      '<div class="exp">'+expandHTML(c)+'</div></div>'+
      '<button class="fav'+(on?" on":"")+'" type="button" aria-label="Καρφίτσωμα">'+(on?"★":"☆")+'</button>';
  }

  function inView(el){
    var r=el.getBoundingClientRect(), vh=window.innerHeight||document.documentElement.clientHeight;
    return r.bottom>-120 && r.top<vh+120;
  }
  var paintQueued=false;
  function paint(){
    maps();
    var list=document.getElementById("list");
    if(!list) return;
    var nodes=list.querySelectorAll(".card[data-card], .mnc[data-mnc]");
    for(var k=0;k<nodes.length;k++){
      var n=nodes[k];
      if(!inView(n)) continue;
      var id=n.getAttribute("data-mnc")||n.getAttribute("data-card");
      var cc=CM[id]; if(!cc) continue;
      if(n.classList.contains("mnc")){
        var fav=n.querySelector(".fav");
        if(fav){ var on=pins().indexOf(id)>-1; fav.classList.toggle("on",on); fav.textContent=on?"★":"☆"; }
        continue;
      }
      build(n,cc);
    }
    paintQueued=false;
  }
  function queuePaint(){ if(paintQueued) return; paintQueued=true; requestAnimationFrame(paint); }
  /* legacy no-op kept for any external caller */
  function _paintAll(){
    maps();
    var list=document.getElementById("list");
    if(!list) return;
    list.querySelectorAll(".card[data-card], .mnc[data-mnc]").forEach(function(n){
      var id=n.getAttribute("data-mnc")||n.getAttribute("data-card");
      var c=CM[id]; if(!c) return;
      if(n.classList.contains("mnc")){
        var fav=n.querySelector(".fav");
        if(fav){ var on=pins().indexOf(id)>-1; fav.classList.toggle("on",on); fav.textContent=on?"★":"☆"; }
        return;
      }
      build(n,c);
    });
  }
  /* alias: callers use paint(); we repoint below */

  document.addEventListener("click",function(e){
    var t=e.target;
    if(!t||!t.closest) return;
    var fav=t.closest(".mnc .fav");
    if(fav){
      var card=fav.closest(".mnc"), id=card.getAttribute("data-mnc");
      var p=pins(), i=p.indexOf(id);
      if(i>-1) p.splice(i,1); else p.unshift(id);
      setPins(p);
      var on=p.indexOf(id)>-1;
      fav.classList.toggle("on",on); fav.textContent=on?"★":"☆";
      e.stopPropagation(); e.preventDefault();
      return;
    }
    if(t.closest(".mnc .exp")) return;
    var tg=t.closest(".mnc .tg"), card2=t.closest(".mnc");
    if(card2&&(tg||!t.closest("button"))){
      card2.classList.toggle("open");
      var op=card2.classList.contains("open");
      card2.setAttribute("aria-expanded",op?"true":"false");
      var b=card2.querySelector(".tg");
      if(b) b.textContent=op?"Λιγότερα":"Λεπτομέρειες";
      e.stopPropagation(); e.preventDefault();
    }
  },true);

  document.addEventListener("keydown",function(e){
    if(e.key!=="Enter"&&e.key!==" "&&e.key!=="Spacebar") return;
    var t=e.target;
    if(!t||!t.classList||!t.classList.contains("mnc")) return;
    e.preventDefault();
    t.classList.toggle("open");
    var op=t.classList.contains("open");
    t.setAttribute("aria-expanded",op?"true":"false");
    var b=t.querySelector(".tg");
    if(b) b.textContent=op?"Λιγότερα":"Λεπτομέρειες";
  });

  function boot(){
    inject(); paint();
    window.addEventListener("scroll",queuePaint,{passive:true});
    window.addEventListener("resize",queuePaint,{passive:true});
    var list=document.getElementById("list");
    if(list) new MutationObserver(queuePaint).observe(list,{childList:true,subtree:true});
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",boot);
  else boot();
})();
