from pathlib import Path
import json

root = Path(__file__).resolve().parents[1] / 'data' / 'renas-knowledge'
root.mkdir(parents=True, exist_ok=True)

items = [
{
'id':'science-math','title':'العلوم والرياضيات','keywords':['علوم','علم','فيزياء','كيمياء','احياء','فضاء','رياضيات','معادلة','نسبة','احتمال','إحصاء'],
'answer':'المنهج العلمي يبدأ بسؤال أو ملاحظة، ثم فرضية قابلة للاختبار، وجمع بيانات، وتحليل، واستنتاج، ونشر يسمح بالتدقيق والتكرار. ميّز بين الفرضية والنظرية والقانون، واذكر افتراضات النموذج ونطاق صلاحيته والوحدات وعدم اليقين. في الرياضيات عرّف الرموز والمجال، حافظ على تكافؤ طرفي المعادلة، ثم عوّض بالحل في المعادلة الأصلية وافحص القيود. الاحتمال بين صفر وواحد؛ ميّز بين الاستقلال والتنافي، ولا تفترض تساوي النتائج دون مبرر. في الإحصاء لا تعمم نتيجة عينة على المجتمع دون تمثيل مناسب وحجم وتصميم واضحين. لا تقدم نموذجاً رياضياً بديلاً عن تقييم طبي أو هندسي أو قرار سلامة، وتحقق من المصادر الزمنية الحديثة.',
'links':[{'label':'OpenStax: Scientific Method','href':'https://openstax.org/books/physics/pages/1-2-the-scientific-methods'},{'label':'NIST: Measurement Uncertainty','href':'https://www.nist.gov/itl/sed/topic-areas/measurement-uncertainty'},{'label':'OpenStax: Probability','href':'https://openstax.org/books/college-algebra-2e/pages/9-7-probability'}],
'priority':6},
{
'id':'technology-programming','title':'التكنولوجيا والبرمجة','keywords':['تقنية','تكنولوجيا','برمجة','كود','بايثون','جافاسكربت','خوارزمية','ويب','أمن','تصيد'],
'answer':'ابدأ بتحديد المدخلات والمخرجات والقيود وحالات الحافة، ثم اكتب شبه كود واختبارات قبل التنفيذ. قيّم الخوارزمية من حيث الصحة والزمن والذاكرة، وقسّم البرنامج إلى دوال ووحدات ذات مسؤوليات واضحة. في الويب استخدم HTML للبنية وCSS للتنسيق وJavaScript للسلوك، واجعل الوصولية والتصميم المتجاوب جزءاً من البداية. لا تثق بالمدخلات: تحقق منها على الخادم، استخدم استعلامات آمنة، أقل صلاحية، ولا تكشف الأسرار في الكود أو السجلات. فعّل MFA واستخدم كلمات مرور فريدة ومدير كلمات مرور، وراجع التوثيق الرسمي والإصدارات الحالية.',
'links':[{'label':'Python Tutorial','href':'https://docs.python.org/3/tutorial/index.html'},{'label':'MDN JavaScript Guide','href':'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide'},{'label':'OWASP Top 10','href':'https://owasp.org/Top10/2025/'},{'label':'NIST MFA','href':'https://www.nist.gov/itl/smallbusinesscyber/guidance-topic/multi-factor-authentication'}],
'priority':6},
{
'id':'ai','title':'الذكاء الاصطناعي والنماذج اللغوية','keywords':['ذكاء اصطناعي','تعلم آلي','نموذج لغوي','شبكة عصبية','تدريب','RAG','استرجاع','هلوسة','خصوصية'],
'answer':'النموذج اللغوي ينتج تنبؤات احتمالية وليس حقائق مضمونة، لذلك اطلب مصادر وطبّق مراجعة بشرية في الصحة والقانون والمال والسلامة. استخدم RAG عندما تحتاج معرفة حديثة أو خاصة: استرجع وثائق موثوقة، أضفها للسياق، واعرض الاستشهادات. قيّم الاسترجاع والتوليد معاً، وراقب اكتمال الإجابة وتأسيسها في الوثائق. قلّل البيانات والصلاحيات، واختبر حقن التعليمات غير المباشر وتسريب البيانات والتحيز والمحتوى الضار. وثّق نسخة النموذج ومصدر البيانات وتاريخ التقييم، ولا تعتبر إطار إدارة المخاطر ضماناً قانونياً.',
'links':[{'label':'Google ML Crash Course: LLMs','href':'https://developers.google.com/machine-learning/crash-course/llm'},{'label':'NIST AI RMF','href':'https://www.nist.gov/itl/ai-risk-management-framework'},{'label':'RAG Evaluation Guide','href':'https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/rag/rag-llm-evaluation-phase'}],
'priority':6},
{
'id':'literature-language','title':'الأدب واللغة والكتابة','keywords':['أدب','شعر','رواية','لغة','نحو','كتابة','مقال','تحرير','ترجمة','حقوق مؤلف'],
'answer':'حدد الغرض والجمهور والفكرة قبل الكتابة، ثم راجع البنية والحجة وترابط الفقرات قبل اللغة والتدقيق النهائي. في تحليل النص افصل بين التلخيص والوصف والشرح والتقييم، واسند الحكم إلى شاهد أو سمة أسلوبية. في إعادة الصياغة احفظ المعنى وانسب الأفكار لمصدرها، وضع النص المنقول في اقتباس واضح. احترم حقوق المؤلف في النسخ والترجمة والتحوير والنشر، فالتفاصيل القانونية تختلف حسب البلد والاستخدام ولا تقدم حكماً قانونياً نهائياً دون مختص.',
'links':[{'label':'WIPO Copyright Arabic','href':'https://www.wipo.int/copyright/ar/'},{'label':'Purdue OWL Editing','href':'https://owl.purdue.edu/owl/graduate_writing/graduate_writing_topics/graduate_writing_topics_editing_proofreading_new.html'},{'label':'Steps for Revising','href':'https://owl.purdue.edu/owl/general_writing/the_writing_process/proofreading/steps_for_revising.html'}],
'priority':6},
{
'id':'sports','title':'الرياضة واللياقة','keywords':['رياضة','لياقة','تمرين','عضلات','جري','كرة','تدريب','تغذية رياضية','مباراة'],
'answer':'اجعل الحركة عادة مستمرة وابدأ بما يمكن الحفاظ عليه ثم زد الجرعة تدريجياً. كمرجع صحي عام، توصي منظمة الصحة العالمية البالغين بنحو 150 دقيقة أسبوعياً من النشاط متوسط الشدة أو ما يعادله، مع تمارين تقوية بحسب القدرة. اجمع بين النشاط الهوائي والقوة والحركة، واعتبر النوم والتعافي والطاقة والترطيب أجزاء من التدريب. لا تفترض أن المكملات أفضل من الطعام، واستشر مختصاً عند المرض أو الإصابة أو الحمل أو التدريب التنافسي. تحقق من الخبر الرياضي عبر المصدر الرسمي والتاريخ والسياق.',
'links':[{'label':'WHO Physical Activity','href':'https://www.who.int/news-room/fact-sheets/detail/physical-activity'},{'label':'ACSM Sports Nutrition','href':'https://acsm.org/ten-sports-nutrition-facts/'},{'label':'USADA Nutrition','href':'https://www.usada.org/substances/nutrition/'}],
'priority':6},
{
'id':'health','title':'الصحة والتثقيف الطبي','keywords':['صحة','مرض','أعراض','دواء','طبيب','حمى','طوارئ','تشخيص','تغذية'],
'answer':'هذه معلومات تثقيفية وليست تشخيصاً أو وصفة علاج. صعوبة التنفس، ألم الصدر المستمر، النزف الذي لا يتوقف، الإغماء، الارتباك، التشنج، الألم الشديد المفاجئ، أو ابتلاع مادة سامة تستدعي الاتصال بالطوارئ المحلية فوراً. لا تبدأ دواءً أو توقفه أو تغير الجرعة اعتماداً على إجابة عامة؛ راجع الطبيب أو الصيدلي واذكر الحساسية والحمل والأمراض المزمنة. افحص الجهة الناشرة وتاريخ التحديث والمراجع، وفضّل الجهات الصحية الرسمية، ولا تؤخر الرعاية العاجلة بسبب البحث أو المحادثة.',
'links':[{'label':'MedlinePlus Emergency Signs','href':'https://medlineplus.gov/ency/article/001927.htm'},{'label':'MedlinePlus Evaluating Information','href':'https://medlineplus.gov/evaluatinghealthinformation.html'},{'label':'WHO Medication Safety','href':'https://www.who.int/initiatives/medication-without-harm'},{'label':'CDC Vaccines','href':'https://www.cdc.gov/vaccines/index.html'}],
'priority':7},
{
'id':'daily-productivity','title':'الدردشة اليومية والإنتاجية','keywords':['كيف حالك','مرحبا','دردشة','فضفضة','نصيحة','وقت','مهام','دراسة','خطة','إنتاجية','قلق'],
'answer':'ابدأ بفهم مقصد الشخص وإعادة صياغة ما فهمته، ثم اسأل هل يريد الاستماع أم خيارات عملية. استخدم تعاطفاً غير علاجي ولا تشخّص المشاعر أو تدّعي فهماً كاملاً. لتحويل الهدف إلى خطة، حدّد نتيجة وموعداً، قسّم المهمة إلى أول خطوة، وزّع وقت النوم والراحة والعمل، واترك هامشاً للتغيير. للتعلم استخدم الاسترجاع النشط والتباعد والتغذية الراجعة بدلاً من إعادة القراءة وحدها. اعرض الاقتراحات كخيارات، واحترم الاختلافات والحدود. هذا ليس علاجاً نفسياً؛ عند خطر وشيك أو إيذاء النفس أو الآخرين شجّع التواصل الفوري مع الطوارئ أو مختص موثوق.',
'links':[{'label':'APA: Conversations and Wellbeing','href':'https://www.apa.org/monitor/2023/11/conversations-key-to-wellbeing'},{'label':'Cornell Time Management','href':'https://lsc.cornell.edu/managing-time/'},{'label':'UNC Active Learning','href':'https://learningcenter.unc.edu/tips-and-tools/studying-101-study-smarter-not-harder/'}],
'priority':6},
{
'id':'platform-safety','title':'خدمات المنصة والخصوصية والأمان','keywords':['منصة','رصيد','ريمو','خطة','اشتراك','دفع','خصوصية','كلمة مرور','مفتاح API','تصيد','حساب'],
'answer':'اشرح للمستخدم خدمات المنصة والرصيد والخطط بحسب الإعدادات الحالية، ولا تخترع سعراً أو رصيداً أو سياسة. لا تشارك كلمة المرور أو مفتاح API أو رمز التحقق أو رقم البطاقة الكامل. استخدم كلمة مرور طويلة وفريدة، فعّل المصادقة متعددة العوامل، تحقق من الرابط الرسمي، ودوّر المفتاح فوراً إذا انكشف. عند نشاط غير معروف غيّر كلمة المرور وسجّل الخروج من الجلسات وأبلغ الدعم الرسمي. تفاصيل الدفع والخصوصية والاسترداد والخطط قابلة للتغير، لذلك يجب فحص الإعداد الحالي قبل قرار مالي أو أمني.',
'links':[{'label':'CISA MFA','href':'https://www.cisa.gov/MFA'},{'label':'FTC Phishing','href':'https://consumer.ftc.gov/articles/how-recognize-avoid-phishing-scams'},{'label':'OpenAI Privacy','href':'https://openai.com/consumer-privacy/'}],
'priority':6},
]

for item in items:
    (root / f"{item['id']}.json").write_text(json.dumps(item, ensure_ascii=False, indent=2) + '\n')
print(f'created {len(items)} knowledge files in {root}')
