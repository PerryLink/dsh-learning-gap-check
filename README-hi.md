# dsh-learning-gap-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · ऑफ़लाइन स्थानीय केवल-पठन प्लगइन
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **5,337** (2026-10-07 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-learning-gap-check); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-learning-gap-check` प्रशिक्षण और HR टीमों के लिए एक ऑफ़लाइन, स्थानीय केवल-पठन DeepSeek Harness (DSH) प्लगइन है। यह JSON या YAML योग्यता-अंतर और विकास-योजना लेजर (कर्मचारी हेडर और प्रति योग्यता पंक्तियाँ) पढ़ता है और पद/योग्यता पूर्णता, संख्यात्मक स्तर पार्सिंग, अंतर अंकगणित, कार्रवाई स्वामी और समय-सीमा कवरेज व तिथि क्रम सत्यापित करने हेतु `rules/learning-gap-check.yaml` के `LG-001` से `LG-007` नियमों का मूल्यांकन करता है।

![dsh-learning-gap-check tool card screenshot](docs/assets/dsh-learning-gap-check-tool-card-2026-12-13.png)

## त्वरित आरंभ

1. DSH में प्लगइन इंस्टॉल और सक्षम करें:

```bash
dsh plugin --profile <name> add dsh-learning-gap-check
```

2. चैट में बंडल किया गया क्विकस्टार्ट नमूना (`samples/quickstart/input/LG-001-unsafe.json`) चलाएँ:

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. रिपॉज़िटरी डायरेक्टरी से ऑफ़लाइन अपेक्षित आउटपुट पुनरुत्पादित करने के लिए:

```bash
pnpm run build && node samples/quickstart/run.mjs
```

अपेक्षित सारांश: `learning_gap_check: 1 issue(s) — error 0, warn 1, info 0`, `skipped: 2` (पूर्ण आउटपुट `samples/quickstart/expected/result.json` में)।

![Quickstart screenshot](docs/assets/quickstart.png)

## मुख्य क्षमताएँ

- **स्वचालित कॉलम सामान्यीकरण**: पद, योग्यता, आवश्यक/वास्तविक/अंतर स्तर, प्रशिक्षण कार्रवाई, स्वामी, देय तिथि, पूर्णता तिथि और स्थिति के लिए चीनी व अंग्रेजी उपनाम पहचानता है (केस-, स्पेस-, अंडरस्कोर- और हाइफ़न-इनसेंसिटिव)।
- **अंतर अंकगणित और क्लोज़र जाँच (`LG-001`–`LG-003`, `LG-005`–`LG-006`)**: सत्यापित करता है कि `position` या `competency` में से कम से कम एक भरा हो, `actualLevel` संख्यात्मक हो, `gapLevel` `requiredLevel - actualLevel` के बराबर हो (सहिष्णुता `0`), भरी कार्रवाइयों में `owner` व `dueAt` हों, और `dueAt` तिथि `completedAt` से पहले न हो।
- **कॉन्फ़िगर करने योग्य संस्थागत नीतियाँ (`LG-004`, `LG-007`)**: संगठन-विशिष्ट अंतर सीमाओं और अनुमत स्थिति शब्दावली का समर्थन करता है; अनकॉन्फ़िगर नियम चुपचाप पास होने के बजाय `skipped` में रिपोर्ट होते हैं।
- **लोड-टाइम इनवेरिएंट वाला डेटा-आधारित नियमसेट**: सभी 7 नियम लागू गंभीरता सीमाओं (`derived-from-principle` `warn` तक, `institutional-configuration` `info` तक) के साथ YAML में रहते हैं।
- **पारदर्शी पार्स चेतावनियाँ**: अज्ञात कॉलम या अपार्स करने योग्य तिथियाँ दिखाने के लिए `issues` और `skipped` के साथ `warnings` ऐरे लौटाता है।

## कार्यप्रणाली

![dsh-learning-gap-check workflow diagram](docs/assets/dsh-learning-gap-check-flow-v5-light.svg)

प्लगइन एकल टूल `learning_gap_check` पंजीकृत करता है। यह स्थानीय पथ (`file`) या इनलाइन स्ट्रिंग (`material`) से JSON या YAML लेजर पढ़ता है, कॉलम हेडर सामान्य करता है, `rules/learning-gap-check.yaml` (या कॉन्फ़िगर किए गए प्रतिस्थापन) के 7 नियमों का मूल्यांकन करता है और कारण सहित संरचित `issues`, `skipped` और पार्स `warnings` लौटाता है।

## कमांड, टूल और UI

| टूल | उद्देश्य | प्रमुख पैरामीटर |
|---|---|---|
| `learning_gap_check` | लर्निंग-गैप लेजर पर `LG-001`–`LG-007` अंकगणित और क्लोज़र जाँच चलाएँ | `file`, `material` |

सभी प्लगइन कुंजियों, नियम पैरामीटर, परिभाषाओं और लेजर प्रारूप उदाहरणों के लिए [docs/configuration.md](docs/configuration.md) देखें। प्लगइन कस्टम UI पैनल या स्लैश कमांड जोड़े बिना मानक DSH टूल कार्ड के माध्यम से रेंडर होता है।

## कॉन्फ़िगरेशन

प्लगइन तुरंत काम करता है। सभी 5 प्लगइन कॉन्फ़िगरेशन कुंजियाँ (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) `cordis.yml` / प्रोफ़ाइल पैच में सेट की जा सकती हैं, जबकि नियम-स्तरीय पैरामीटर (जैसे `LG-004` सीमा और `LG-007` स्थिति शब्दावली) `rules/learning-gap-check.yaml` में रहते हैं। पूर्ण विवरण [docs/configuration.md](docs/configuration.md) में हैं।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **अनुमतियाँ**: केवल उपयोगकर्ता-निर्दिष्ट स्थानीय फ़ाइलें पढ़ता है (`writes: []`, `network: false`, `external: []`)। कोई नेटवर्क अनुरोध, मॉडल कॉल, डिस्क लेखन या प्रति संग्रहण नहीं।
- **समीक्षा सीमा**: केवल शाब्दिक और अंकगणितीय विसंगतियाँ दिखाता है; यह कर्मचारी क्षमता, मूल्यांकन निष्पक्षता या प्रशिक्षण प्रभावशीलता का निर्णय नहीं करता और कभी HR या प्रबंधक समीक्षा का विकल्प नहीं बनता।
- **मानक संदर्भ सीमा**: सिद्धांत-व्युत्पन्न नियम GB/T 19025—2023 (*Quality management — Guidelines for competence management and people development*) का संदर्भ देते हैं; शब्दशः खंड पाठ शामिल न होने से गंभीरता `warn` तक सीमित है और ISO 10015:2019 के साथ किसी स्वीकृति संबंध का दावा नहीं है।
- **अनकॉन्फ़िगर नियम डिफ़ॉल्ट रूप से स्किप**: `LG-004` (`threshold: 0`) और `LG-007` (`values: []`) डिफ़ॉल्ट रूप से `skipped` होते हैं; खाली `issues` सूची का अर्थ कभी स्किप नियम पास होना नहीं है।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **पैकेज प्रबंधक**: `pnpm@11.7.0`
- **रनटाइम**: Windows, macOS और Linux पर पूर्णतः ऑफ़लाइन स्थानीय निष्पादन

## एक्सटेंशन और उन्नत उपयोग

- **लक्षित नियम रन**: प्रोफ़ाइल पैच में `onlyRules` या `disabledRules` सेट करें और `skipNotes` में आंतरिक नीति संस्करण दर्ज करें।
- **संस्थागत सीमाएँ और स्थितियाँ सक्षम करें**: `rules/learning-gap-check.yaml` कॉपी करें, `LG-004` के लिए `threshold: 1` सेट करें व `LG-007` के लिए `values` भरें, फिर `rulesFile` को कस्टम फ़ाइल पर इंगित करें।
- **Excel वर्कफ़्लो**: `learning_gap_check` को एकल लेजर पास करने से पहले Excel स्प्रेडशीट को JSON या YAML में रूपांतरित करें।

## अक्सर पूछे जाने वाले प्रश्न

**प्र: यदि हमारा लेजर टेक्स्ट रेटिंग ("Proficient") या लेटर ग्रेड (A/B/C) उपयोग करता है तो क्या होगा?**
उ: `LG-002` के लिए `actualLevel` का संख्यात्मक होना आवश्यक है और यह गैर-संख्यात्मक पाठ को चिह्नित करेगा। पहले रेटिंग को संख्यात्मक पैमाने पर बदलें या `disabledRules` से `LG-002` व `LG-003` बंद करें।

**प्र: `LG-004` और `LG-007` कभी समस्याएँ रिपोर्ट नहीं करते — क्या वे पास हो गए?**
उ: नहीं। दोनों अनकॉन्फ़िगर आते हैं और संगठन द्वारा अंतर सीमा व स्थिति शब्दावली तय होने तक स्पष्ट रूप से `skipped` में रिपोर्ट होते हैं।

**प्र: क्या लेजर डेटा अपलोड या डिस्क पर सहेजा जाता है?**
उ: नहीं। जाँचें पूरी तरह इन-मेमोरी और केवल-पठन हैं; केवल टूल आउटपुट (पथ और प्रभावित सेल अंश सहित) DSH होस्ट सत्र लॉग में जाता है।

## पारिस्थितिकी तंत्र और इंटरऑपरेबिलिटी

`dsh-learning-gap-check` PerryLink DeepSeek Harness प्लगइन परिवार (99 Apache-2.0 प्लगइन) का हिस्सा है और [dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check) जैसे प्रशिक्षण/समीक्षा टूल का पूरक है। पूर्ण कैटलॉग [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` और `check:lockfile` चलाता है। अधिक विवरण के लिए [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) और [SECURITY.md](SECURITY.md) देखें। [Apache-2.0](LICENSE) के तहत लाइसेंस प्राप्त।

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- automd:footer -->
