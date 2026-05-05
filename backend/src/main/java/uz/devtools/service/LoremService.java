package uz.devtools.service;

import org.springframework.stereotype.Service;
import uz.devtools.dto.LoremResponse;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;

// Lorem Ipsum generator — 3 ta corpus (lotincha, o'zbekcha, aralash).
// SecureRandom shart emas: bu cosmetic dummy text.
@Service
public class LoremService {

    private static final String[] LATIN_WORDS = {
            "lorem", "ipsum", "dolor", "sit", "amet", "consectetur", "adipiscing", "elit", "sed",
            "do", "eiusmod", "tempor", "incididunt", "ut", "labore", "et", "dolore", "magna",
            "aliqua", "enim", "ad", "minim", "veniam", "quis", "nostrud", "exercitation",
            "ullamco", "laboris", "nisi", "aliquip", "ex", "ea", "commodo", "consequat", "duis",
            "aute", "irure", "in", "reprehenderit", "voluptate", "velit", "esse", "cillum",
            "fugiat", "nulla", "pariatur", "excepteur", "sint", "occaecat", "cupidatat", "non",
            "proident", "sunt", "culpa", "qui", "officia", "deserunt", "mollit", "anim", "id",
            "est", "laborum", "vitae", "tortor", "diam", "donec", "nibh", "lacus", "auctor",
            "fringilla", "porttitor", "ligula", "vestibulum", "ante", "primis"
    };

    // O'zbekcha "lorem" — keng tarqalgan tabiat va madaniyat so'zlari
    private static final String[] UZBEK_WORDS = {
            "salom", "osmon", "yulduz", "quyosh", "oy", "ona", "vatan", "tabiat", "gulzor",
            "daryo", "tog'", "dengiz", "shamol", "yomg'ir", "qor", "bahor", "yoz", "kuz", "qish",
            "ishq", "muhabbat", "do'st", "qadr", "hayot", "yo'l", "kitob", "maktab", "dasturchi",
            "kompyuter", "kod", "yangilik", "tezlik", "kuch", "hikmat", "donolik", "go'zallik",
            "she'r", "ashula", "raqs", "bayram", "tabassum", "quvonch", "umid", "orzu", "niyat",
            "samimiyat", "mehr", "ezgulik", "haqiqat", "adolat", "erkinlik", "tinchlik", "dunyo",
            "shahar", "qishloq", "uy", "bog'", "dala", "bulut", "havo", "suv", "olov", "yer",
            "non", "choy", "mehmon", "do'stlik", "birodarlik", "uzluksiz", "behisob", "mangu",
            "shirin", "go'zal", "yorug'", "tinch", "muloyim", "yaqin"
    };

    private final Random random = new Random();

    public LoremResponse generate(String type, int count, String language, boolean startWithLorem) {
        // Validatsiya
        if (count < 1) {
            return LoremResponse.error("Soni kamida 1 bo'lishi kerak");
        }
        if (count > 100) {
            return LoremResponse.error("Soni 100 dan oshmasligi kerak");
        }

        String[] corpus = chooseCorpus(language);
        String text;
        switch (type == null ? "" : type.toLowerCase()) {
            case "words":
                text = generateWords(count, corpus);
                break;
            case "sentences":
                text = generateSentences(count, corpus);
                break;
            case "paragraphs":
            case "":
                text = generateParagraphs(count, corpus, startWithLorem, language);
                break;
            default:
                return LoremResponse.error("Noma'lum type: " + type);
        }

        LoremResponse r = new LoremResponse();
        r.setValid(true);
        r.setText(text);
        r.setCharacterCount(text.length());
        r.setWordCount(countWords(text));
        r.setParagraphCount(countParagraphs(text));
        return r;
    }

    private String[] chooseCorpus(String language) {
        if (language == null) return LATIN_WORDS;
        switch (language.toLowerCase()) {
            case "uzbek":
                return UZBEK_WORDS;
            case "mixed":
                String[] mixed = new String[LATIN_WORDS.length + UZBEK_WORDS.length];
                System.arraycopy(LATIN_WORDS, 0, mixed, 0, LATIN_WORDS.length);
                System.arraycopy(UZBEK_WORDS, 0, mixed, LATIN_WORDS.length, UZBEK_WORDS.length);
                return mixed;
            case "lorem":
            default:
                return LATIN_WORDS;
        }
    }

    private String generateWords(int count, String[] corpus) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < count; i++) {
            if (i > 0) sb.append(' ');
            sb.append(corpus[random.nextInt(corpus.length)]);
        }
        return sb.toString();
    }

    private String generateSentences(int count, String[] corpus) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < count; i++) {
            if (i > 0) sb.append(' ');
            sb.append(buildSentence(corpus));
        }
        return sb.toString();
    }

    private String generateParagraphs(int count, String[] corpus, boolean startWithLorem, String language) {
        List<String> paragraphs = new ArrayList<>();
        for (int i = 0; i < count; i++) {
            int sentenceCount = 3 + random.nextInt(5); // 3..7
            StringBuilder p = new StringBuilder();
            for (int j = 0; j < sentenceCount; j++) {
                if (j > 0) p.append(' ');
                if (i == 0 && j == 0 && startWithLorem) {
                    // Birinchi paragraf birinchi jumla — klassik boshlanish
                    p.append(classicOpener(language));
                } else {
                    p.append(buildSentence(corpus));
                }
            }
            paragraphs.add(p.toString());
        }
        return String.join("\n\n", paragraphs);
    }

    // Tasodifiy 5–15 so'zli jumla, birinchi harf katta, oxirida nuqta
    private String buildSentence(String[] corpus) {
        int wordCount = 5 + random.nextInt(11); // 5..15
        StringBuilder s = new StringBuilder();
        for (int i = 0; i < wordCount; i++) {
            if (i > 0) s.append(' ');
            String w = corpus[random.nextInt(corpus.length)];
            if (i == 0) {
                s.append(Character.toUpperCase(w.charAt(0))).append(w.substring(1));
            } else {
                s.append(w);
            }
            // O'rtada tasodifiy vergul
            if (i > 0 && i < wordCount - 2 && random.nextInt(8) == 0) {
                s.append(',');
            }
        }
        s.append('.');
        return s.toString();
    }

    private String classicOpener(String language) {
        if ("uzbek".equalsIgnoreCase(language)) {
            return "Salom dunyo, bu yerda o'zbekcha namuna matn boshlanadi.";
        }
        // Standart Lorem ipsum boshlanishi
        return "Lorem ipsum dolor sit amet, consectetur adipiscing elit.";
    }

    private int countWords(String text) {
        if (text == null || text.isBlank()) return 0;
        return text.trim().split("\\s+").length;
    }

    private int countParagraphs(String text) {
        if (text == null || text.isBlank()) return 0;
        // \n\n bo'yicha ajratamiz; bo'shlarni hisoblamaymiz
        String[] parts = text.split("\\n\\s*\\n");
        int n = 0;
        for (String p : parts) if (!p.isBlank()) n++;
        return n == 0 ? 1 : n;
    }
}
