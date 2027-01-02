# dsh-learning-gap-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड समर्थित) · Node `^24.22.3 || >=26.13.1` · ऑफ़लाइन स्थानीय केवल-पठन प्लगइन
<!-- /automd:compat -->

## अवलोकन

`dsh-learning-gap-check` प्रशिक्षण और HR टीमों के लिए एक ऑफ़लाइन, स्थानीय केवल-पठन DeepSeek Harness (DSH) प्लगइन है। यह JSON या YAML योग्यता-अंतर और विकास-योजना लेज़र (कर्मचारी हेडर + प्रति-योग्यता पंक्तियाँ) पढ़ता है और `rules/learning-gap-check.yaml` के `LG-001` से `LG-007` नियमों द्वारा पद/योग्यता पूर्णता, संख्यात्मक स्तर पार्सिंग, अंतर अंकगणित, प्रशिक्षण कार्रवाई स्वामी व समय-सीमा समापन तथा तिथि क्रम की जाँच करता है।

![dsh-learning-gap-check टूल कार्ड स्क्रीनशॉट](docs/assets/dsh-learning-gap-check-tool-card-2026-12-13.png)

## त्वरित शुरुआत

1. DSH में प्लगइन इंस्टॉल और सक्षम करें:

```bash
dsh plugin --profile <name> add dsh-learning-gap-check
```

### इंस्टॉल के बाद पहला प्रॉम्प्ट आज़माएँ

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别।

*(बंडल नमूना: `samples/quickstart/input/LG-001-unsafe.json`)*

2. चैट में बंडल नमूना (`samples/quickstart/input/LG-001-unsafe.json`) चलाएँ:

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. रिपॉजिटरी डायरेक्टरी से ऑफ़लाइन अपेक्षित आउटपुट दोहराने के लिए चलाएँ:

```bash
pnpm run build && node samples/quickstart/run.mjs
```

अपेक्षित सारांश: `learning_gap_check: 1 issue(s) — error 0, warn 1, info 0`, `skipped: 2` (पूर्ण आउटपुट `samples/quickstart/expected/result.json` में)।

![त्वरित शुरुआत स्क्रीनशॉट](docs/assets/quickstart.png)

## मुख्य क्षमताएँ

- **स्वचालित कॉलम सामान्यीकरण**: पद, योग्यता, आवश्यक/वास्तविक/अंतर स्तर, प्रशिक्षण कार्रवाई, स्वामी, नियत तिथि, पूर्णता तिथि और स्थिति के चीनी व अंग्रेज़ी उपनाम पहचानता है।
- **अंतर अंकगणित और समापन जाँच (`LG-001`–`LG-003`, `LG-005`–`LG-006`)**: `position`/`competency` उपस्थिति, संख्यात्मक `actualLevel`, सटीक `gapLevel = requiredLevel - actualLevel` (सहिष्णुता `0`), भरी कार्रवाइयों पर `owner` व `dueAt` और `dueAt >= completedAt` की जाँच।
- **कॉन्फ़िगर करने योग्य संस्थागत नीतियाँ (`LG-004`, `LG-007`)**: संगठन-विशिष्ट अंतर सीमा और अनुमत स्थिति शब्दावली समर्थित; अनकॉन्फ़िगर नियम चुपचाप पास होने के बजाय `skipped` में दर्ज होते हैं।
- **डेटा-संचालित नियम सेट**: सभी 7 नियम YAML में हैं और लोड समय पर गंभीरता सीमा (`derived-from-principle` अधिकतम `warn`, `institutional-configuration` अधिकतम `info`) लागू करते हैं।
- **पारदर्शी पार्स चेतावनियाँ**: `issues` और `skipped` के साथ अज्ञात कॉलम या अमान्य तिथियों को `warnings` सरणी में रिपोर्ट करता है।

## यह कैसे काम करता है

![dsh-learning-gap-check कार्यप्रवाह आरेख](docs/assets/dsh-learning-gap-check-flow-v5-light.svg)

प्लगइन एक टूल `learning_gap_check` पंजीकृत करता है। यह `file` या `material` से JSON/YAML लेज़र पढ़कर कॉलम सामान्यीकृत करता है, `rules/learning-gap-check.yaml` (या कस्टम फ़ाइल) के 7 नियम चलाता है और `issues`, `skipped`, व `warnings` लौटाता है।

## कमांड, टूल और UI

| टूल | उद्देश्य | प्रमुख पैरामीटर |
|---|---|---|
| `learning_gap_check` | योग्यता-अंतर और विकास-योजना लेज़र पर `LG-001`–`LG-007` अंकगणित व समापन जाँच चलाएँ | `file`, `material` |

सभी कॉन्फ़िग कुंजियाँ, नियम पैरामीटर और लेज़र उदाहरण [docs/configuration.md](docs/configuration.md) में देखें। प्लगइन मानक DSH टूल कार्ड से रेंडर होता है और कोई अलग UI या स्लैश कमांड नहीं जोड़ता।

## कॉन्फ़िगरेशन

प्लगइन बिना कॉन्फ़िग के काम करता है। सभी 5 प्लगइन कॉन्फ़िगरेशन कुंजियाँ (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) `cordis.yml` / profile patch में सेट की जा सकती हैं, जबकि नियम पैरामीटर (`LG-004` सीमा व `LG-007` स्थिति सूची) `rules/learning-gap-check.yaml` में रहते हैं। विवरण [docs/configuration.md](docs/configuration.md) में देखें।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **अनुमतियाँ**: केवल उपयोगकर्ता-निर्दिष्ट स्थानीय फ़ाइलें पढ़ता है (`writes: []`, `network: false`, `external: []`)। कोई नेटवर्क कॉल, बाहरी मॉडल या डिस्क लेखन नहीं।
- **समीक्षा सीमा**: केवल शाब्दिक व अंकगणितीय अंतर बताता है; कर्मचारी दक्षता या प्रशिक्षण प्रभावशीलता का निर्णय नहीं देता और HR या प्रबंधक समीक्षा का स्थान नहीं लेता।
- **मानक संदर्भ सीमा**: सिद्धांत नियम GB/T 19025—2023 का संदर्भ देते हैं, पर मूल पाठ बंडल न होने से गंभीरता `warn` तक सीमित है और ISO 10015:2019 के साथ किसी स्वीकृति संबंध का दावा नहीं किया जाता।
- **अनकॉन्फ़िगर नियम डिफ़ॉल्ट स्किप**: `LG-004` (`threshold: 0`) और `LG-007` (`values: []`) डिफ़ॉल्ट रूप से `skipped` में जाते हैं; खाली `issues` का अर्थ स्किप नियमों का पास होना नहीं है।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड समर्थित)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **पैकेज मैनेजर**: `pnpm@11.28.5`
- **रनटाइम**: Windows, macOS और Linux पर पूर्ण ऑफ़लाइन स्थानीय निष्पादन

## एक्सटेंशन और उन्नत उपयोग

- **सीमित नियम निष्पादन**: profile patch में `onlyRules` या `disabledRules` सेट करें और `skipNotes` में आंतरिक नीति संस्करण लिखें।
- **संस्थागत सीमा और स्थितियाँ सक्षम करें**: `rules/learning-gap-check.yaml` कॉपी कर `LG-004` के लिए `threshold: 1` और `LG-007` के लिए `values` भरें, फिर `rulesFile` से पास करें।
- **Excel वर्कफ़्लो**: पहले Excel को JSON या YAML में बदलें और फिर `learning_gap_check` को दें।

## अक्सर पूछे जाने वाले प्रश्न

**प्रश्न: यदि लेज़र में टेक्स्ट रेटिंग या A/B/C ग्रेड हों तो क्या होगा?**
उत्तर: `LG-002` को संख्यात्मक `actualLevel` चाहिए, इसलिए गैर-संख्यात्मक मान फ़्लैग होंगे। उन्हें संख्यात्मक पैमाने में बदलें या `disabledRules` में `LG-002` व `LG-003` अक्षम करें।

**प्रश्न: `LG-004` और `LG-007` से कोई समस्या नहीं आई — क्या इसका मतलब वे पास हो गए?**
उत्तर: नहीं। दोनों अनकॉन्फ़िगर होने के कारण `skipped` में दर्ज होते हैं और केवल आपके मानदंड सेट करने पर चलते हैं।

**प्रश्न: क्या लेज़र डेटा अपलोड या डिस्क पर सहेजा जाता है?**
उत्तर: नहीं। जाँच केवल स्थानीय मेमोरी में केवल-पठन मोड में चलती है।

## इकोसिस्टम और इंटरऑपरेबिलिटी

`dsh-learning-gap-check` PerryLink DeepSeek Harness प्लगइन परिवार (99 Apache-2.0 प्लगइन) का हिस्सा है और `dsh-essay-rubric-check` के साथ काम करता है। पूर्ण सूची [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` क्रमशः `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` और `check:lockfile` चलाता है। विवरण [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) और [SECURITY.md](SECURITY.md) में देखें। [Apache-2.0](LICENSE) के तहत लाइसेंस प्राप्त।

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- /automd:footer -->
