export const FR = 'fr' as const;
export const AR = 'ar' as const;
export type Lang = typeof FR | typeof AR;

export const translations: Record<string, { fr: string; ar: string }> = {
  /* Nav */
  'nav.citizen':       { fr: 'Portail Citoyen',       ar: 'بوابة المواطن' },
  'nav.dashboard':     { fr: 'Tableau de bord',        ar: 'لوحة القيادة' },
  'nav.complaints':    { fr: 'Réclamations',            ar: 'الشكايات' },
  'nav.map':           { fr: 'Carte (Merzouga)',        ar: 'الخريطة (مرزوكة)' },
  'nav.knowledge':     { fr: 'Graphe de Connaissance',  ar: 'رسم المعرفة' },
  'nav.reports':       { fr: 'Rapports',                ar: 'التقارير' },
  'nav.settings':      { fr: 'Paramètres',              ar: 'الإعدادات' },
  'nav.adminPanel':    { fr: 'Plateforme Intelligente', ar: 'منصة التسيير الذكية' },

  /* Citizen */
  'cit.title':         { fr: 'Nidaa',                   ar: 'نداء' },
  'cit.subtitle':      { fr: 'Signaler un problème',    ar: 'تبليغ عن مشكل' },
  'cit.adminAccess':   { fr: 'Accès Admin',             ar: 'دخول المشرف' },
  'cit.placeholder':   { fr: 'Décrivez le problème ici... ou utilisez le vocal', ar: 'شرح المشكل هنا... أو سجل بالصوت' },
  'cit.send':          { fr: 'Envoyer',                 ar: 'إرسال' },
  'cit.photo':         { fr: 'Photo',                   ar: 'صورة' },
  'cit.photoOk':       { fr: 'Photo OK',                ar: 'الصورة جاهزة' },
  'cit.gps':           { fr: 'GPS',                     ar: 'GPS' },
  'cit.gpsActive':     { fr: 'GPS Actif',               ar: 'GPS نشط' },
  'cit.gpsSearching':  { fr: 'Recherche...',            ar: 'بحث...' },
  'cit.record':        { fr: 'Parler',                  ar: 'تسجيل' },
  'cit.stop':          { fr: 'Arrêter',                 ar: 'إيقاف' },
  'cit.noGps':         { fr: 'Géolocalisation non supportée.', ar: 'تحديد الموقع غير مدعوم.' },
  'cit.gpsError':      { fr: 'Impossible d\'obtenir la position.', ar: 'تعذر الحصول على الموقع.' },
  'cit.noContent':     { fr: 'Veuillez fournir une description vocale/écrite ou une photo.', ar: 'يرجى تقديم وصف صوتي/كتابي أو صورة.' },

  /* Success */
  'succ.title':        { fr: 'Signalement Envoyé',      ar: 'تم إرسال بلاغك بنجاح' },
  'succ.subtitle':     { fr: 'Merci pour votre contribution. Les services compétents ont été notifiés.', ar: 'شكرا لمساهمتك. تم إبلاغ الجهات المختصة.' },
  'succ.newReport':    { fr: 'Nouveau Signalement',     ar: 'بلاغ جديد' },

  /* Admin Dashboard */
  'dash.title':        { fr: 'Aperçu général des réclamations', ar: 'لوحة القيادة' },
  'dash.total':        { fr: 'Total',                   ar: 'إجمالي الشكايات' },
  'dash.urgent':       { fr: 'Urgent',                  ar: 'شكايات عاجلة' },
  'dash.inProgress':   { fr: 'En cours',                ar: 'قيد المعالجة' },
  'dash.resolved':     { fr: 'Résolu',                  ar: 'تم الحل' },
  'dash.mapTitle':     { fr: 'Carte Interactive',       ar: 'الخريطة التفاعلية' },
  'dash.statsByCat':   { fr: 'Statistiques par catégorie', ar: 'إحصائيات حسب النوع' },
  'dash.priorityDist': { fr: 'Répartition par priorité', ar: 'توزيع الأولويات' },
  'dash.statusBreak':  { fr: 'Statut des réclamations', ar: 'حالة الشكايات' },
  'dash.mapOverview':  { fr: 'Aperçu des signalements', ar: 'خريطة مرزوكة' },
  'dash.online':       { fr: 'En ligne',                ar: 'متصل بالشبكة' },
  'dash.province':     { fr: 'Province de Merzouga',    ar: 'إقليم مرزوكة' },
  'dash.admin':        { fr: 'Administrateur',          ar: 'المسؤول' },

  /* Complaints List */
  'comp.title':        { fr: 'Liste des réclamations',  ar: 'لائحة الشكايات' },
  'comp.id':           { fr: 'ID',                      ar: 'الرمز' },
  'comp.priority':     { fr: 'Priorité',                ar: 'الأولوية' },
  'comp.category':     { fr: 'Catégorie',               ar: 'الصنف' },
  'comp.location':     { fr: 'Lieu',                    ar: 'المكان' },
  'comp.status':       { fr: 'Statut',                  ar: 'الحالة' },
  'comp.date':         { fr: 'Date',                    ar: 'التاريخ' },
  'comp.image':        { fr: 'Image',                   ar: 'الصورة' },
  'comp.action':       { fr: 'Action',                  ar: 'إجراء' },
  'comp.back':         { fr: 'Retour à la liste',       ar: 'العودة إلى القائمة' },

  /* Complaint Detail */
  'det.original':      { fr: 'Texte original (Darija/Arabe)', ar: 'النص الأصلي (الدارجة/العربية)' },
  'det.translation':   { fr: 'Traduction IA (Français)', ar: 'الترجمة بالذكاء الاصطناعي (الفرنسية)' },
  'det.noPhoto':       { fr: 'Aucune photo',            ar: 'لا توجد صورة' },
  'det.aiAnalysis':    { fr: 'Analyse IA',              ar: 'تحليل الذكاء الاصطناعي' },
  'det.fraudScore':    { fr: 'Score de Fraude',         ar: 'مؤشر الاحتيال' },
  'det.relevance':     { fr: 'Pertinence',              ar: 'الملاءمة' },
  'det.entities':      { fr: 'Entités extraites',       ar: 'الكيانات المستخرجة' },
  'det.sensors':       { fr: 'Capteurs de l\'appareil', ar: 'مستشعرات الجهاز' },
  'det.network':       { fr: 'Réseau',                  ar: 'الشبكة' },
  'det.battery':       { fr: 'Batterie',                ar: 'البطارية' },
  'det.validate':      { fr: 'Valider la réclamation',  ar: 'التحقق من البلاغ' },
  'det.safe':          { fr: 'Sûr',                     ar: 'آمن' },
  'det.notFound':      { fr: 'Réclamation introuvable', ar: 'البلاغ غير موجود' },

  /* Priorities */
  'prio.urgent':       { fr: 'Urgent',                  ar: 'عاجل' },
  'prio.normal':       { fr: 'Normal',                  ar: 'عادي' },
  'prio.low':          { fr: 'Faible',                  ar: 'منخفض' },
  'prio.urgentFull':   { fr: 'Urgent',                  ar: 'عاجل (Urgent)' },
  'prio.normalFull':   { fr: 'Normal',                  ar: 'عادي (Normal)' },
  'prio.lowFull':      { fr: 'Faible',                  ar: 'منخفض (Faible)' },

  /* Statuses */
  'stat.pending':      { fr: 'En attente',              ar: 'قيد الانتظار' },
  'stat.processing':   { fr: 'En cours',                ar: 'قيد المعالجة' },
  'stat.validated':    { fr: 'Validée',                 ar: 'تم التحقق' },
  'stat.rejected':     { fr: 'Rejetée',                 ar: 'مرفوض' },
  'stat.resolved':     { fr: 'Résolue',                 ar: 'تم الحل' },

  /* Categories */
  'cat.voirie':        { fr: 'Voirie',                  ar: 'الطرق' },
  'cat.eau':           { fr: 'Eau',                     ar: 'الماء' },
  'cat.electricite':   { fr: 'Électricité',             ar: 'الكهرباء' },
  'cat.assainissement':{ fr: 'Assainissement',          ar: 'النظافة' },
  'cat.eclairage':     { fr: 'Éclairage',               ar: 'الإنارة' },
  'cat.espaces_verts': { fr: 'Espaces Verts',           ar: 'المساحات الخضراء' },
  'cat.autre':         { fr: 'Autre',                   ar: 'أخرى' },

  /* Reports */
  'rep.title':         { fr: 'Rapports et Dossiers',    ar: 'التقارير والمجلدات' },
  'rep.folders':       { fr: 'Dossiers',                ar: 'المجلدات' },
  'rep.generate':      { fr: 'Générer un rapport',      ar: 'إنشاء تقرير' },
  'rep.period':        { fr: 'Période',                 ar: 'الفترة' },
  'rep.category':      { fr: 'Catégorie',               ar: 'الصنف' },
  'rep.pdfPreview':    { fr: 'Aperçu du rapport (PDF)', ar: 'معاينة التقرير (PDF)' },
  'rep.pdfHint':       { fr: 'Sélectionnez les critères pour générer l\'aperçu', ar: 'حدد المعايير لإنشاء المعاينة' },
  'rep.download':      { fr: 'Télécharger PDF',         ar: 'تحميل PDF' },
  'rep.week':          { fr: 'Cette semaine',           ar: 'هذا الأسبوع' },
  'rep.month':         { fr: 'Ce mois',                 ar: 'هذا الشهر' },
  'rep.year':          { fr: 'Cette année',             ar: 'هذه السنة' },
  'rep.allCats':       { fr: 'Toutes les catégories',   ar: 'جميع الأصناف' },

  /* Map */
  'map.fullTitle':     { fr: 'Carte interactive - Région de Merzouga', ar: 'الخريطة التفاعلية - منطقة مرزوكة' },
  'map.legend':        { fr: 'Légende',                 ar: 'مفتاح الخريطة' },
  'map.viewPoints':    { fr: 'Vue: Points',             ar: 'عرض: نقاط' },
  'map.viewHeatmap':   { fr: 'Vue: 3D Heatmap',         ar: 'عرض: خريطة حرارية' },
  'map.noData':        { fr: 'Aucun signalement',       ar: 'لا توجد بلاغات' },
  'map.weight':        { fr: 'Poids',                   ar: 'الوزن' },
  'map.zone':          { fr: 'Zone',                    ar: 'المنطقة' },

  /* Knowledge Graph */
  'kg.title':          { fr: 'Graphe de connaissance interactif', ar: 'رسم المعرفة' },
  'kg.legend':         { fr: 'Légende',                 ar: 'وسيلة الإيضاح' },
  'kg.complaint':      { fr: 'Réclamations',            ar: 'بلاغات' },
  'kg.category':       { fr: 'Catégories',              ar: 'أصناف' },
  'kg.status':         { fr: 'Statuts',                 ar: 'حالات' },
  'kg.location':       { fr: 'Lieux',                   ar: 'مواقع' },
  'kg.of':             { fr: 'de',                      ar: 'من' },

  /* Agent Panel */
  'agent.title':       { fr: 'CHIKA-OS // Assistant IA', ar: 'CHIKA-OS // المساعد الذكي' },
  'agent.prompts':     { fr: 'Prompts',                  ar: 'الأوامر' },
  'agent.placeholder': { fr: 'Entrez une commande...',   ar: 'أدخل أمرا...' },
  'agent.listening':   { fr: 'Écoute en cours...',       ar: 'جار الاستماع...' },
  'agent.waiting':     { fr: 'Système en ligne. En attente de commandes vocales ou textuelles.', ar: 'النظام جاهز. في انتظار الأوامر الصوتية أو النصية.' },
  'agent.generating':  { fr: 'Génération en cours...',   ar: 'جار التوليد...' },
  'agent.dataReady':   { fr: 'Données filtrées générées', ar: 'تم إنشاء البيانات المفلترة' },

  /* General */
  'lang.switch':       { fr: 'العربية',                 ar: 'Français' },
  'lang.label':        { fr: 'Langue',                  ar: 'اللغة' },
  'loading':           { fr: 'Chargement...',           ar: 'جار التحميل...' },
};

export function t(key: string, lang: Lang): string {
  return translations[key]?.[lang] ?? key;
}
