(() => {
  'use strict';

  // ==================== Constants & Storage Keys ====================
  const BISMILLAH_PHRASE = 'بسم الله الرحمن الرحيم';
  const STORAGE_KEYS = {
    theme: 'theme',
    winterMode: 'focus_winter_mode',
    lang: 'focus_lang',
    muted: 'focus_muted',
    timerPrefs: 'focus_timer_prefs',
    audio: 'focus_audio',
    lastPlayedAudioDate: 'focus_opening_audio_last_played',
    days: 'focus_days',
    tasks: 'tasks',
    weeklyReports: 'focus_weekly_reports',
    includeFriday: 'focus_weekly_include_friday',
    azkarList: 'focus_azkar_list',
    lastDailyAzkarDate: 'focus_last_daily_azkar_date',
  };

  const DEFAULT_AZKAR = [
    'بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ.',
    'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا وَرَسُولًا.',
    'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا.',
    'اللَّهُمَّ لَا سَهْلَ إِلَّا مَا جَعَلْتَهُ سَهْلًا، وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلًا.',
    'رَبِّ اشْرَحْ لِي صَدْرِي، وَيَسِّرْ لِي أَمْرِي.',
    'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ.',
  ];

  const ARABIC_DAYS = [
    'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت',
  ];
  const ARABIC_MONTHS = [
    'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
  ];
  const ENGLISH_DAYS = [
    'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
  ];
  const ENGLISH_DAYS_SHORT = [
    'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat',
  ];
  const ENGLISH_MONTHS_SHORT = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];

  // ==================== Offline Translation Dictionary ====================
  const TRANSLATIONS = {
    en: {
      appTitle: 'Work & Focus',
      appSubtitle: 'Productivity Timer & Daily Work Log',
      langSwitchLabel: 'عربي',
      langSwitchTitle: 'التبديل إلى العربية',
      themeToggleTitle: 'Toggle Dark/Light mode',
      winterModeOnTitle: 'Winter Mode: ON (click to turn off)',
      winterModeOffTitle: 'Winter Mode: OFF (click to turn on)',
      toastWinterOn: '❄️ Winter atmosphere enabled',
      toastWinterOff: '☀️ Winter atmosphere disabled',
      muteTitle: 'Sound enabled (click to mute)',
      unmuteTitle: 'Sound muted (click to unmute)',
      todayBadge: 'Today',
      tabFocus: 'Timer & Tasks',
      tabHistory: 'Days & History',
      tabReports: 'Weekly Reports',
      preset10m: '10m',
      preset25m: '25m',
      preset50m: '50m',
      preset1h: '1h',
      preset2h: '2h',
      preset3h: '3h',
      hoursLabel: 'Hours',
      minutesLabel: 'Minutes',
      setBtn: 'Set',
      sessionLabelPlaceholder: 'Session subject / label (optional, e.g. Math, Quran, Coding...)',
      startBtn: 'Start',
      resumeBtn: 'Resume',
      pauseBtn: 'Pause',
      resetBtn: 'Reset',
      finishLogBtn: 'Finish & Log Session',
      statusReady: 'Ready to focus',
      statusFocusing: 'Started at {time} · Focusing...',
      statusPaused: 'Paused (started at {time})',
      openingAudioTitle: 'Daily Opening Audio:',
      openingAudioDesc: 'Plays automatically once per day on the very first session after 12:00 AM local time. Subsequent sessions on the same day and resuming from Pause start silently.',
      chooseAudioBtn: 'Choose Audio File',
      testVoiceBtn: '▶ Test Voice',
      stopAudioBtn: '⏹ Stop Audio',
      removeFileBtn: 'Remove File',
      audioSourceCustom: 'Custom File',
      audioSourceLocal: 'bismillah.mp3',
      audioSourceSpeech: 'Web Speech (AR)',
      audioStatusCustom: 'Loaded file: {name}',
      audioStatusLocal: 'Auto-detected bismillah.mp3 in project folder.',
      audioStatusSpeech: 'Using browser Arabic Web Speech API fallback.',
      dailyAudioReady: "Ready for today's first session",
      dailyAudioReadyPill: "🔊 Ready for today's first session",
      dailyAudioPlayed: 'Already played today — resets at 12:00 AM',
      dailyAudioPlayedPill: '✓ Opening audio played today',
      todaysTasksTitle: "Today's Tasks",
      taskInputPlaceholder: 'Add a task for today...',
      addTaskBtn: '+ Add',
      emptyTodayTasks: 'No tasks added for today yet.',
      pendingTasksTitle: 'Pending Tasks',
      emptyPendingTasks: '✨ All caught up! No pending tasks.',
      historyTitle: 'Days & Study History',
      historySubtitle: 'Automatically grouped by your local calendar date (resets daily at 12:00 AM). Click any day to view its timeline.',
      overallDays: 'Days',
      overallSessions: 'Total Sessions',
      overallTime: 'Total Time',
      todayTotalPrefix: "Today's total",
      totalPrefix: 'Total',
      tasksPrefix: 'Tasks',
      subsectionSessions: 'Study Sessions',
      subsectionTasks: 'Daily Tasks',
      emptyDaySessions: 'No study sessions logged for this day.',
      emptyDayTasks: 'No tasks recorded for this day.',
      defaultSessionName: 'Session #{num}',
      deleteSessionLabel: 'Delete session',
      deleteTaskLabel: 'Delete task',
      deleteDayTitle: 'Delete day from history',
      deleteDayConfirmTitle: 'Delete Day?',
      deleteDayConfirmMsg: 'Deleting "{date}" will permanently remove all of its logged study sessions and tasks (including any unfinished tasks). This action cannot be undone.',
      confirmDeleteBtn: 'Delete Day',
      clearTodayBtn: 'Clear Today',
      clearTodayTitle: "Clear today's sessions and tasks",
      clearTodayConfirmTitle: "Clear Today's Data?",
      clearTodayConfirmMsg: "This will permanently wipe all of today's logged study sessions and tasks and reset today to 0. This action cannot be undone.",
      confirmClearBtn: 'Clear Today',
      cancelBtn: 'Cancel',
      toastDayDeleted: 'Day deleted from history',
      toastTodayCleared: "Today's data cleared",
      reportsTitle: 'Weekly Reports',
      reportsSubtitle: 'Saturday–Thursday weekly summaries with A4 preview and optional PDF export. Archived automatically after Thursday 11:59 PM.',
      includeFridayLabel: 'Include Friday (Sat–Fri)',
      includeFridayShort: 'Include Friday',
      archivedReportsHeading: 'Saved & Past Weeks',
      currentWeekBadge: 'Current Week (In Progress)',
      savedSnapshotBadge: 'Saved Report',
      unsavedWeekBadge: 'Not Archived Yet',
      previewReportBtn: 'Preview Report',
      generateReportBtn: 'Save Snapshot',
      updateReportBtn: 'Update',
      backToReportsBtn: '← Back to Reports',
      downloadPdfBtn: '⬇ Download / Save as PDF',
      reportDocTitle: 'Weekly Productivity Report',
      reportDateLabel: 'Report Date',
      kpiTotalTime: 'Total Time',
      kpiTotalSessions: 'Total Sessions',
      kpiAvgDaily: 'Avg / Day',
      kpiBestDay: 'Most Productive',
      tasksOverviewTitle: 'Tasks Overview',
      tasksWrittenLabel: 'Total',
      tasksCompletedLabel: 'Completed',
      tasksUnfinishedLabel: 'Unfinished',
      completionRateLabel: 'Completion Rate',
      dailyChartTitle: 'Daily Hours Breakdown',
      dayByDayTitle: 'Day-by-Day Breakdown',
      noActivityLogged: 'No activity logged',
      tableColNum: '#',
      tableColSubject: 'Subject / Label',
      tableColTime: 'Time',
      tableColDuration: 'Duration',
      taskDoneBadge: 'Done ✓',
      taskNotDoneBadge: 'Not Done ✗',
      weeklyRecapTitle: 'Weekly Tasks Recap',
      completedThisWeek: 'Completed Tasks',
      unfinishedThisWeek: 'Unfinished Tasks',
      noCompletedTasks: 'No completed tasks this week.',
      noUnfinishedTasks: 'No unfinished tasks this week!',
      noArchivedReports: 'No past weekly reports yet. Completed weeks are archived automatically after Thursday 11:59 PM.',
      deleteReportTitle: 'Delete saved report',
      deleteReportConfirmTitle: 'Delete Saved Report?',
      deleteReportConfirmMsg: 'This will permanently delete the saved weekly report for "{range}". Your daily history will not be affected.',
      confirmDeleteReportBtn: 'Delete Report',
      toastReportSaved: 'Weekly report snapshot saved',
      toastReportUpdated: 'Weekly report snapshot updated',
      toastReportDeleted: 'Saved weekly report deleted',
      farmTitle: 'Focus Farm',
      farmHide: 'Hide',
      farmShow: 'Show farm',
      farmCanvasLabel: 'Pixel art farm that grows with your total focus time',
      farmLevelLabel: 'Level {n} • {name}',
      farmLevelName1: 'Cozy Clearing',
      farmLevelName2: 'First Sprouts',
      farmLevelName3: 'Growing Homestead',
      farmLevelName4: 'Orchard Corner',
      farmLevelName5: 'Barnyard',
      farmLevelName6: 'Lively Ranch',
      farmLevelName7: 'Windmill Hill',
      farmLevelName8: 'Pondside Farm',
      farmLevelName9: 'Grand Homestead',
      farmUnlock2: 'Sprouting crops & wooden path',
      farmUnlock3: 'Fences, well & mature crops',
      farmUnlock4: 'Fruit trees & blooming bushes',
      farmUnlock5: 'Red barn & chimney smoke',
      farmUnlock6: 'Chickens & sheep',
      farmUnlock7: 'Windmill',
      farmUnlock8: 'Pond & wooden dock',
      farmUnlock9: 'Two-story farmhouse, lanterns & flower beds',
      farmUnlockBonus: 'Extra flowers & crops',
      farmNextUnlock: 'Next unlock: {name} — {left} left',
      farmTotalTime: 'Farm time: {time}',
      farmStreakTitle: 'Daily study streak. 3 days: butterflies & fireflies · 7 days: golden wildflowers & a festive banner · 14 days: shooting stars / rainbow. Missing a day only resets the streak — your farm never shrinks.',
      farmStatusIdle: 'Resting at the cottage',
      farmStatusWalking: 'Heading to work',
      farmStatusWorking: 'Building the farm',
      farmStatusBreak: 'Tea break',
      farmStatusCelebrating: 'Session done! 🎉',
      farmExpandTitle: 'Expand Farm (Ambient View)',
      farmExitTitle: 'Exit Ambient View (Esc)',
      farmFullscreenEnter: 'Fullscreen (F)',
      farmFullscreenExit: 'Exit Fullscreen (F)',
      farmPeekShow: 'Show Timer',
      farmPeekHide: 'Hide Timer',
      farmAmbientPlay: 'Start Session',
      farmAmbientPause: 'Pause Session',
      farmAmbientResume: 'Resume Session',
      openAzkarBtn: 'Daily Opening Azkar',
      dailyAzkarTitle: 'Morning & Evening Azkar',
      morningAzkarLabel: 'Morning Azkar',
      eveningAzkarLabel: 'Evening Azkar',
      azkarStateRead: 'Read ✓',
      azkarStateUnread: 'Not read yet',
      dailyAzkarStatusNone: 'Not read yet today',
      dailyAzkarStatusMorningLeft: 'Morning Azkar remaining',
      dailyAzkarStatusEveningLeft: 'Evening Azkar remaining',
      dailyAzkarStatusBothDone: 'Completed today ✨',
      azkarPrefix: 'Azkar',
      subsectionDailyAzkar: 'Morning & Evening Azkar',
      toastMorningAzkarDone: '☀️ Morning Azkar marked as read',
      toastEveningAzkarDone: '🌙 Evening Azkar marked as read',
      toastBothAzkarDone: '✨ Completed both Morning & Evening Azkar today!',
      azkarQuickReady: 'Ready today',
      azkarQuickDone: 'Read today ✓',
      azkarSheetTitle: 'Daily Opening Azkar',
      azkarManageBtn: 'Manage',
      azkarDoneManageBtn: 'Done Editing',
      azkarAddPlaceholder: 'Write a new zikr or dua...',
      azkarAddBtn: '+ Add Zikr',
      azkarRestoreBtn: 'Restore Defaults',
      azkarRestoreConfirmTitle: 'Restore Default Azkar?',
      azkarRestoreConfirmMsg: 'This will replace your current Azkar list with the original 6 built-in azkar & duas.',
      azkarRestoreConfirmBtn: 'Restore Defaults',
      azkarSkipBtn: 'Skip',
      azkarDoneStartBtn: 'Done — Start Timer',
      azkarCloseBtn: 'Close',
      azkarHintCheckAll: 'Check all items to continue, or tap Skip',
      azkarHintReady: 'All read! Ready to begin your session',
      azkarHintManage: 'Add, remove, or restore your opening azkar & duas',
      azkarEmptyList: 'Your Azkar list is empty. Tap "Manage" to add custom azkar or restore defaults.',
      azkarDeleteItemLabel: 'Delete zikr',
      toastAzkarAdded: 'Added to your Azkar list',
      toastAzkarDeleted: 'Removed from your Azkar list',
      toastAzkarRestored: 'Default Azkar restored',
      toastMuted: 'Sound muted',
      toastUnmuted: 'Sound unmuted',
      toastAudioStopped: 'Audio stopped',
      toastAudioLoaded: 'Loaded "{name}" for Daily Opening Audio',
      toastAudioLoadedNoPersist: 'Loaded "{name}" (too large to persist across reloads)',
      toastAudioRemoved: 'Removed custom audio file',
      toastUnmuteToTest: 'Unmute sound to test audio',
      toastMinDuration: 'Please set a duration of at least 1 minute.',
      toastNoTimeElapsed: 'No study time recorded yet.',
      toastSessionComplete: 'Session complete! Logged {duration}.',
      toastSessionLogged: "Logged {duration} to today's log.",
      toastSessionDeleted: 'Session deleted',
    },
    ar: {
      appTitle: 'برنامج العمل والتركيز',
      appSubtitle: 'تنظيم العمل وإدارة الوقت والمهام اليومية',
      langSwitchLabel: 'EN',
      langSwitchTitle: 'Switch to English',
      themeToggleTitle: 'تبديل الوضع الليلي / النهاري',
      winterModeOnTitle: 'أجواء شتوية: مفعّلة (اضغط للإيقاف)',
      winterModeOffTitle: 'أجواء شتوية: متوقفة (اضغط للتفعيل)',
      toastWinterOn: '❄️ تم تفعيل الأجواء الشتوية',
      toastWinterOff: '☀️ تم إيقاف الأجواء الشتوية',
      muteTitle: 'الصوت مفعّل (اضغط للكتم)',
      unmuteTitle: 'الصوت مكتوم (اضغط للتشغيل)',
      todayBadge: 'اليوم',
      tabFocus: 'المؤقت والمهام',
      tabHistory: 'الأيام والسجل',
      tabReports: 'التقارير الأسبوعية',
      preset10m: '10 د',
      preset25m: '25 د',
      preset50m: '50 د',
      preset1h: '1 ساعة',
      preset2h: '2 ساعة',
      preset3h: '3 ساعات',
      hoursLabel: 'ساعات',
      minutesLabel: 'دقائق',
      setBtn: 'ضبط',
      sessionLabelPlaceholder: 'عنوان الجلسة (اختياري، مثل: رياضيات، قرآن، برمجة...)',
      startBtn: 'ابدأ',
      resumeBtn: 'استئناف',
      pauseBtn: 'إيقاف مؤقت',
      resetBtn: 'إعادة ضبط',
      finishLogBtn: 'إنهاء وتسجيل الجلسة',
      statusReady: 'جاهز للتركيز',
      statusFocusing: 'بدأت في {time} · جاري التركيز...',
      statusPaused: 'متوقف مؤقتاً (بدأت في {time})',
      openingAudioTitle: 'الصوت الافتتاحي اليومي:',
      openingAudioDesc: 'يعمل تلقائياً مرة واحدة فقط يومياً مع أول جلسة تبدأ بعد الساعة 12:00 منتصف الليل. الجلسات التالية في نفس اليوم والاستئناف بعد الإيقاف المؤقت تبدأ بصمت.',
      chooseAudioBtn: 'اختيار ملف صوتي',
      testVoiceBtn: '▶ تجربة الصوت',
      stopAudioBtn: '⏹ إيقاف الصوت',
      removeFileBtn: 'إزالة الملف',
      audioSourceCustom: 'ملف مخصص',
      audioSourceLocal: 'bismillah.mp3',
      audioSourceSpeech: 'نطق المتصفح',
      audioStatusCustom: 'الملف المحمّل: {name}',
      audioStatusLocal: 'تم اكتشاف ملف bismillah.mp3 تلقائياً في مجلد المشروع.',
      audioStatusSpeech: 'يتم استخدام النطق الصوتي العربي للمتصفح كبديل.',
      dailyAudioReady: 'جاهز لأول جلسة اليوم',
      dailyAudioReadyPill: '🔊 جاهز لأول جلسة اليوم',
      dailyAudioPlayed: 'تم تشغيله اليوم — يتجدد الساعة 12:00 ص',
      dailyAudioPlayedPill: '✓ تم تشغيل الصوت الافتتاحي اليوم',
      todaysTasksTitle: 'مهام اليوم',
      taskInputPlaceholder: 'أضف مهمة لليوم...',
      addTaskBtn: '+ إضافة',
      emptyTodayTasks: 'لا توجد مهام مضافة لليوم بعد.',
      pendingTasksTitle: 'مهام لم تُنجز',
      emptyPendingTasks: '✨ أحسنت! لا توجد مهام معلّقة.',
      historyTitle: 'الأيام وسجل الدراسة',
      historySubtitle: 'يتم تجميع الجلسات تلقائياً حسب التاريخ المحلي (يتجدد يومياً الساعة 12:00 ص). اضغط على أي يوم لعرض التفاصيل.',
      overallDays: 'الأيام',
      overallSessions: 'إجمالي الجلسات',
      overallTime: 'إجمالي الوقت',
      todayTotalPrefix: 'إجمالي اليوم',
      totalPrefix: 'إجمالي',
      tasksPrefix: 'المهام',
      subsectionSessions: 'جلسات الدراسة',
      subsectionTasks: 'مهام اليوم',
      emptyDaySessions: 'لا توجد جلسات مسجلة لهذا اليوم.',
      emptyDayTasks: 'لا توجد مهام مسجلة لهذا اليوم.',
      defaultSessionName: 'جلسة #{num}',
      deleteSessionLabel: 'حذف الجلسة',
      deleteTaskLabel: 'حذف المهمة',
      deleteDayTitle: 'حذف اليوم من السجل',
      deleteDayConfirmTitle: 'حذف اليوم نهائياً؟',
      deleteDayConfirmMsg: 'سيؤدي حذف "{date}" إلى إزالة جميع جلسات العمل والمهام المسجلة في هذا اليوم نهائياً (بما في ذلك المهام غير المنجزة). لا يمكن التراجع عن هذا الإجراء.',
      confirmDeleteBtn: 'حذف اليوم',
      clearTodayBtn: 'مسح اليوم',
      clearTodayTitle: 'مسح جلسات ومهام اليوم',
      clearTodayConfirmTitle: 'مسح بيانات اليوم؟',
      clearTodayConfirmMsg: 'سيؤدي هذا إلى مسح جميع جلسات العمل والمهام المسجلة اليوم نهائياً وإعادة عداد اليوم إلى الصفر. لا يمكن التراجع عن هذا الإجراء.',
      confirmClearBtn: 'مسح البيانات',
      cancelBtn: 'إلغاء',
      toastDayDeleted: 'تم حذف اليوم من السجل',
      toastTodayCleared: 'تم مسح بيانات اليوم',
      reportsTitle: 'التقارير الأسبوعية',
      reportsSubtitle: 'ملخصات أسبوعية من السبت إلى الخميس مع معاينة A4 وتصدير PDF اختياري. يتم حفظ التقرير تلقائياً بعد انتهاء الخميس الساعة 11:59 م.',
      includeFridayLabel: 'تضمين الجمعة (السبت – الجمعة)',
      includeFridayShort: 'تضمين الجمعة',
      archivedReportsHeading: 'التقارير المحفوظة والأسابيع السابقة',
      currentWeekBadge: 'الأسبوع الحالي (قيد التقدم)',
      savedSnapshotBadge: 'تقرير محفوظ',
      unsavedWeekBadge: 'غير محفوظ بعد',
      previewReportBtn: 'معاينة التقرير',
      generateReportBtn: 'حفظ التقرير',
      updateReportBtn: 'تحديث',
      backToReportsBtn: 'العودة للتقارير →',
      downloadPdfBtn: '⬇ تحميل / حفظ بصيغة PDF',
      reportDocTitle: 'التقرير الأسبوعي للعمل والإنجاز',
      reportDateLabel: 'تاريخ التقرير',
      kpiTotalTime: 'إجمالي الوقت',
      kpiTotalSessions: 'إجمالي الجلسات',
      kpiAvgDaily: 'المتوسط اليومي',
      kpiBestDay: 'الأكثر إنتاجية',
      tasksOverviewTitle: 'ملخص المهام',
      tasksWrittenLabel: 'الإجمالي',
      tasksCompletedLabel: 'المنجزة',
      tasksUnfinishedLabel: 'غير المنجزة',
      completionRateLabel: 'نسبة الإنجاز',
      dailyChartTitle: 'ساعات العمل اليومية',
      dayByDayTitle: 'التفاصيل اليومية',
      noActivityLogged: 'لا يوجد نشاط مسجل',
      tableColNum: '#',
      tableColSubject: 'عنوان الجلسة',
      tableColTime: 'الوقت',
      tableColDuration: 'المدة',
      taskDoneBadge: 'منجزة ✓',
      taskNotDoneBadge: 'غير منجزة ✗',
      weeklyRecapTitle: 'ملخص مهام الأسبوع',
      completedThisWeek: 'المهام المنجزة هذا الأسبوع',
      unfinishedThisWeek: 'المهام غير المنجزة هذا الأسبوع',
      noCompletedTasks: 'لا توجد مهام منجزة هذا الأسبوع.',
      noUnfinishedTasks: 'لا توجد مهام غير منجزة هذا الأسبوع!',
      noArchivedReports: 'لا توجد تقارير أسبوعية سابقة بعد. يتم حفظ كل أسبوع تلقائياً بعد انتهاء الخميس الساعة 11:59 م.',
      deleteReportTitle: 'حذف التقرير المحفوظ',
      deleteReportConfirmTitle: 'حذف التقرير الأسبوعي؟',
      deleteReportConfirmMsg: 'سيؤدي هذا إلى حذف التقرير المحفوظ لفترة "{range}" نهائياً. لن تتأثر سجلاتك اليومية في السجل.',
      confirmDeleteReportBtn: 'حذف التقرير',
      toastReportSaved: 'تم حفظ التقرير الأسبوعي',
      toastReportUpdated: 'تم تحديث التقرير الأسبوعي',
      toastReportDeleted: 'تم حذف التقرير الأسبوعي',
      farmTitle: 'مزرعة التركيز',
      farmHide: 'إخفاء',
      farmShow: 'إظهار المزرعة',
      farmCanvasLabel: 'مزرعة بكسل تنمو مع إجمالي وقت تركيزك',
      farmLevelLabel: 'المستوى {n} • {name}',
      farmLevelName1: 'فسحة دافئة',
      farmLevelName2: 'البراعم الأولى',
      farmLevelName3: 'مزرعة نامية',
      farmLevelName4: 'ركن البستان',
      farmLevelName5: 'حظيرة المزرعة',
      farmLevelName6: 'مزرعة نابضة بالحياة',
      farmLevelName7: 'تلة الطاحونة',
      farmLevelName8: 'مزرعة البركة',
      farmLevelName9: 'المزرعة الكبرى',
      farmUnlock2: 'براعم المحاصيل والممر الخشبي',
      farmUnlock3: 'الأسوار والبئر والمحاصيل الناضجة',
      farmUnlock4: 'أشجار الفاكهة والشجيرات المزهرة',
      farmUnlock5: 'الحظيرة الحمراء ودخان المدخنة',
      farmUnlock6: 'الدجاج والخراف',
      farmUnlock7: 'طاحونة الهواء',
      farmUnlock8: 'البركة والرصيف الخشبي',
      farmUnlock9: 'منزل من طابقين وفوانيس وأحواض زهور',
      farmUnlockBonus: 'زهور ومحاصيل إضافية',
      farmNextUnlock: 'الإضافة القادمة: {name} — متبقٍ {left}',
      farmTotalTime: 'وقت المزرعة: {time}',
      farmStreakTitle: 'سلسلة أيام الدراسة المتتالية. 3 أيام: فراشات ويراعات · 7 أيام: زهور برية ذهبية وزينة على الكوخ · 14 يوماً: شهب ليلية / قوس قزح. تفويت يوم يعيد العداد فقط — مزرعتك لا تتراجع أبداً.',
      farmStatusIdle: 'يستريح عند الكوخ',
      farmStatusWalking: 'في الطريق إلى العمل',
      farmStatusWorking: 'يبني المزرعة',
      farmStatusBreak: 'استراحة شاي',
      farmStatusCelebrating: 'أحسنت! 🎉',
      farmExpandTitle: 'تكبير المزرعة (وضع التركيز الكامل)',
      farmExitTitle: 'تصغير والعودة (Esc)',
      farmFullscreenEnter: 'ملء الشاشة (F)',
      farmFullscreenExit: 'الخروج من ملء الشاشة (F)',
      farmPeekShow: 'إظهار الوقت',
      farmPeekHide: 'إخفاء الوقت',
      farmAmbientPlay: 'بدء الجلسة',
      farmAmbientPause: 'إيقاف مؤقت',
      farmAmbientResume: 'استئناف الجلسة',
      openAzkarBtn: 'أذكار بداية اليوم',
      dailyAzkarTitle: 'أذكار الصباح والمساء',
      morningAzkarLabel: 'أذكار الصباح',
      eveningAzkarLabel: 'أذكار المساء',
      azkarStateRead: 'تمت القراءة ✓',
      azkarStateUnread: 'لم تُقرأ بعد',
      dailyAzkarStatusNone: 'لم تقرأ أذكار اليوم بعد',
      dailyAzkarStatusMorningLeft: 'متبقي أذكار الصباح',
      dailyAzkarStatusEveningLeft: 'متبقي أذكار المساء',
      dailyAzkarStatusBothDone: 'أتممت أذكار اليوم ✨',
      azkarPrefix: 'الأذكار',
      subsectionDailyAzkar: 'أذكار الصباح والمساء',
      toastMorningAzkarDone: '☀️ تم تسجيل قراءة أذكار الصباح',
      toastEveningAzkarDone: '🌙 تم تسجيل قراءة أذكار المساء',
      toastBothAzkarDone: '✨ أحسنت! أتممت أذكار الصباح والمساء اليوم',
      azkarQuickReady: 'جاهزة لليوم',
      azkarQuickDone: 'تمت قراءتها ✓',
      azkarSheetTitle: 'أذكار وأدعية بداية اليوم',
      azkarManageBtn: 'تعديل',
      azkarDoneManageBtn: 'إنهاء التعديل',
      azkarAddPlaceholder: 'اكتب ذكراً أو دعاءً جديداً...',
      azkarAddBtn: '+ إضافة ذكر',
      azkarRestoreBtn: 'استعادة الافتراضي',
      azkarRestoreConfirmTitle: 'استعادة الأذكار الافتراضية؟',
      azkarRestoreConfirmMsg: 'سيتم استبدال قائمتك الحالية بالأذكار والأدعية الافتراضية الستة الأصلية.',
      azkarRestoreConfirmBtn: 'استعادة الافتراضي',
      azkarSkipBtn: 'تخطي',
      azkarDoneStartBtn: 'أتممت القراءة — ابدأ التايمر',
      azkarCloseBtn: 'إغلاق',
      azkarHintCheckAll: 'اقرأ وحدّد جميع الأذكار للمتابعة، أو اضغط تخطي',
      azkarHintReady: 'أحسنت! جاهز لبدء جلستك الآن',
      azkarHintManage: 'أضف أذكارك الخاصة، احذف منها، أو استعد القائمة الافتراضية',
      azkarEmptyList: 'قائمة الأذكار فارغة. اضغط "تعديل" لإضافة أذكار جديدة أو استعادة الافتراضي.',
      azkarDeleteItemLabel: 'حذف الذكر',
      toastAzkarAdded: 'تمت إضافة الذكر إلى القائمة',
      toastAzkarDeleted: 'تم حذف الذكر من القائمة',
      toastAzkarRestored: 'تمت استعادة الأذكار الافتراضية',
      toastMuted: 'تم كتم الصوت',
      toastUnmuted: 'تم تشغيل الصوت',
      toastAudioStopped: 'تم إيقاف الصوت',
      toastAudioLoaded: 'تم تحميل "{name}" للصوت الافتتاحي اليومي',
      toastAudioLoadedNoPersist: 'تم تحميل "{name}" (حجم الملف كبير ولن يُحفظ بعد تحديث الصفحة)',
      toastAudioRemoved: 'تمت إزالة الملف الصوتي المخصص',
      toastUnmuteToTest: 'قم بإلغاء كتم الصوت لتجربة التشغيل',
      toastMinDuration: 'يرجى تحديد مدة لا تقل عن دقيقة واحدة.',
      toastNoTimeElapsed: 'لم يمر وقت كافٍ لتسجيل الجلسة بعد.',
      toastSessionComplete: 'انتهت الجلسة! تم تسجيل {duration}.',
      toastSessionLogged: 'تم تسجيل {duration} في سجل اليوم.',
      toastSessionDeleted: 'تم حذف الجلسة',
    },
  };

  let currentLang = localStorage.getItem(STORAGE_KEYS.lang) === 'ar' ? 'ar' : 'en';

  function t(key, vars = {}) {
    const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
    let str = dict[key] ?? TRANSLATIONS.en[key] ?? key;
    Object.entries(vars).forEach(([k, v]) => {
      str = str.replaceAll(`{${k}}`, String(v));
    });
    return str;
  }

  // ==================== Helpers & Locale-Aware Formatters ====================
  function uid(prefix) {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function getLocalDateStr(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function parseLocalDate(dateStr) {
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function addDaysToDateStr(dateStr, delta) {
    const d = parseLocalDate(dateStr);
    d.setDate(d.getDate() + delta);
    return getLocalDateStr(d);
  }

  // Week starts on Saturday (JS getDay() === 6)
  function getWeekStartSaturday(dateStr) {
    const d = parseLocalDate(dateStr);
    const daysSinceSat = (d.getDay() + 1) % 7;
    return addDaysToDateStr(dateStr, -daysSinceSat);
  }

  function formatWeekRange(satDateStr, includeFri) {
    const endDateStr = addDaysToDateStr(satDateStr, includeFri ? 6 : 5);
    const d1 = parseLocalDate(satDateStr);
    const d2 = parseLocalDate(endDateStr);
    const y1 = d1.getFullYear();
    const y2 = d2.getFullYear();

    if (currentLang === 'ar') {
      const wd1 = ARABIC_DAYS[d1.getDay()];
      const wd2 = ARABIC_DAYS[d2.getDay()];
      const m1 = ARABIC_MONTHS[d1.getMonth()];
      const m2 = ARABIC_MONTHS[d2.getMonth()];
      const startPart = `${wd1} ${d1.getDate()} ${m1}${y1 !== y2 ? ` ${y1}` : ''}`;
      const endPart = `${wd2} ${d2.getDate()} ${m2} ${y2}`;
      return `${startPart} – ${endPart}`;
    }

    const wd1 = ENGLISH_DAYS_SHORT[d1.getDay()];
    const wd2 = ENGLISH_DAYS_SHORT[d2.getDay()];
    const m1 = ENGLISH_MONTHS_SHORT[d1.getMonth()];
    const m2 = ENGLISH_MONTHS_SHORT[d2.getMonth()];
    const startPart = `${wd1}, ${m1} ${d1.getDate()}${y1 !== y2 ? `, ${y1}` : ''}`;
    const endPart = `${wd2}, ${m2} ${d2.getDate()}, ${y2}`;
    return `${startPart} – ${endPart}`;
  }

  function formatShortWeekday(dateStr) {
    const dow = parseLocalDate(dateStr).getDay();
    return currentLang === 'ar' ? ARABIC_DAYS[dow] : ENGLISH_DAYS_SHORT[dow];
  }

  function formatDayDate(dateStr) {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    if (currentLang === 'ar') {
      const weekday = ARABIC_DAYS[dateObj.getDay()];
      const month = ARABIC_MONTHS[dateObj.getMonth()];
      return `${weekday} - ${d} ${month} ${y}`;
    }
    const weekday = ENGLISH_DAYS[dateObj.getDay()];
    const month = ENGLISH_MONTHS_SHORT[dateObj.getMonth()];
    return `${weekday}, ${month} ${d}, ${y}`;
  }

  function formatArabicHours(h) {
    if (h === 1) return 'ساعة واحدة';
    if (h === 2) return 'ساعتان';
    if (h >= 3 && h <= 10) return `${h} ساعات`;
    return `${h} ساعة`;
  }

  function formatArabicMinutes(m) {
    if (m === 1) return 'دقيقة واحدة';
    if (m === 2) return 'دقيقتان';
    if (m >= 3 && m <= 10) return `${m} دقائق`;
    return `${m} دقيقة`;
  }

  function formatTotalDuration(totalSeconds) {
    const sec = Math.max(0, Math.round(totalSeconds));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;

    if (currentLang === 'ar') {
      if (sec === 0) return '0 دقيقة';
      if (h === 0 && m === 0) return `${s} ثانية`;
      const parts = [];
      if (h > 0) parts.push(formatArabicHours(h));
      if (m > 0) parts.push(formatArabicMinutes(m));
      return parts.join(' و ');
    }

    if (sec === 0) return '0m';
    if (h === 0 && m === 0) return `${s}s`;
    if (h > 0 && m > 0) return `${h}h ${m}m`;
    if (h > 0) return `${h}h`;
    return `${m}m`;
  }

  function formatSessionDuration(totalSeconds) {
    const sec = Math.max(1, Math.round(totalSeconds));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;

    if (currentLang === 'ar') {
      if (h > 0 && m > 0) return `${h} س ${m} د`;
      if (h > 0) return `${h} س`;
      if (m > 0) return `${m} د`;
      return `${s} ث`;
    }

    if (h > 0 && m > 0) return `${h}h ${m}m`;
    if (h > 0) return `${h}h`;
    if (m > 0) return `${m}m`;
    return `${s}s`;
  }

  function formatSessionCount(count) {
    if (currentLang === 'ar') {
      if (count === 1) return 'جلسة واحدة';
      if (count === 2) return 'جلستان';
      if (count >= 3 && count <= 10) return `${count} جلسات`;
      return `${count} جلسة`;
    }
    return count === 1 ? '1 session' : `${count} sessions`;
  }

  function formatStreakDays(n) {
    if (currentLang === 'ar') {
      if (n === 1) return 'يوم واحد';
      if (n === 2) return 'يومان';
      if (n >= 3 && n <= 10) return `${n} أيام`;
      return `${n} يوم`;
    }
    return n === 1 ? '1 day' : `${n} days`;
  }

  function formatClockTime(timestamp) {
    const d = new Date(timestamp);
    let hours = d.getHours();
    const mins = String(d.getMinutes()).padStart(2, '0');
    const isPM = hours >= 12;
    hours = hours % 12 || 12;
    const hh = String(hours).padStart(2, '0');
    const period = currentLang === 'ar' ? (isPM ? 'م' : 'ص') : (isPM ? 'PM' : 'AM');
    return `${hh}:${mins} ${period}`;
  }

  function formatTimeRange(startTime, endTime) {
    const arrow = currentLang === 'ar' ? '←' : '→';
    return `${formatClockTime(startTime)} ${arrow} ${formatClockTime(endTime)}`;
  }

  function formatTimerDisplay(seconds) {
    const safe = Math.max(0, Math.floor(seconds));
    const h = Math.floor(safe / 3600);
    const m = Math.floor((safe % 3600) / 60);
    const s = safe % 60;
    const mm = String(m).padStart(2, '0');
    const ss = String(s).padStart(2, '0');
    if (h > 0) {
      return `${String(h).padStart(2, '0')}:${mm}:${ss}`;
    }
    return `${mm}:${ss}`;
  }

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  // ==================== Toast & Confirmation Modal ====================
  const toastEl = document.getElementById('toast');
  let toastTimeout = null;
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toastEl.hidden = true;
    }, 3200);
  }

  const confirmModalEl = document.getElementById('confirm-modal');
  const confirmTitleEl = document.getElementById('confirm-modal-title');
  const confirmMessageEl = document.getElementById('confirm-modal-message');
  const confirmOkBtn = document.getElementById('confirm-modal-ok');
  const confirmCancelBtn = document.getElementById('confirm-modal-cancel');
  const confirmCloseBtn = document.getElementById('confirm-modal-close');
  let pendingConfirmAction = null;

  function closeConfirmModal() {
    confirmModalEl.hidden = true;
    pendingConfirmAction = null;
  }

  function openConfirmModal({ title, message, confirmLabel, onConfirm }) {
    confirmTitleEl.textContent = title;
    confirmMessageEl.textContent = message;
    confirmOkBtn.textContent = confirmLabel;
    pendingConfirmAction = onConfirm;
    confirmModalEl.hidden = false;
    confirmCancelBtn.focus();
  }

  confirmOkBtn.addEventListener('click', () => {
    const action = pendingConfirmAction;
    closeConfirmModal();
    if (typeof action === 'function') action();
  });
  confirmCancelBtn.addEventListener('click', closeConfirmModal);
  confirmCloseBtn.addEventListener('click', closeConfirmModal);
  confirmModalEl.addEventListener('click', (e) => {
    if (e.target === confirmModalEl) closeConfirmModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !confirmModalEl.hidden) closeConfirmModal();
  });

  // ==================== Theme ====================
  const root = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');

  function applyTheme(themeName) {
    root.setAttribute('data-theme', themeName);
    const icon = themeName === 'dark' ? '☀️' : '🌙';
    themeBtn.textContent = icon;
    const ambientTheme = document.getElementById('farm-ambient-theme-btn');
    if (ambientTheme) ambientTheme.textContent = icon;
    localStorage.setItem(STORAGE_KEYS.theme, themeName);
    if (window.WinterSnow && window.WinterSnow.refreshTheme) {
      window.WinterSnow.refreshTheme();
    }
  }

  applyTheme(
    localStorage.getItem(STORAGE_KEYS.theme) ||
      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  );

  themeBtn.addEventListener('click', () => {
    applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  // ==================== Winter Atmosphere Toggle (Default: ON) ====================
  const winterToggleBtn = document.getElementById('winter-toggle');
  let isWinterMode = localStorage.getItem(STORAGE_KEYS.winterMode) !== 'false';

  function renderWinterToggle() {
    if (!winterToggleBtn) return;
    winterToggleBtn.classList.toggle('winter-active', isWinterMode);
    winterToggleBtn.setAttribute('aria-pressed', String(isWinterMode));
    const title = isWinterMode ? t('winterModeOnTitle') : t('winterModeOffTitle');
    winterToggleBtn.title = title;
    winterToggleBtn.setAttribute('aria-label', title);
  }

  function applyWinterMode(enabled, announce = false) {
    isWinterMode = Boolean(enabled);
    localStorage.setItem(STORAGE_KEYS.winterMode, String(isWinterMode));
    document.body.classList.toggle('winter-mode', isWinterMode);
    if (window.WinterSnow) {
      window.WinterSnow.setEnabled(isWinterMode);
    }
    renderWinterToggle();
    if (announce) {
      showToast(isWinterMode ? t('toastWinterOn') : t('toastWinterOff'));
    }
  }

  if (winterToggleBtn) {
    winterToggleBtn.addEventListener('click', () => {
      applyWinterMode(!isWinterMode, true);
    });
  }

  // ==================== Current Local Calendar Date ====================
  let currentDateStr = getLocalDateStr();

  // ==================== Audio: Once-Per-Day Opening Audio & End Chime ====================
  const muteBtn = document.getElementById('mute-toggle');
  const bismillahFileInput = document.getElementById('bismillah-file');
  const testBismillahBtn = document.getElementById('test-bismillah');
  const stopAudioBtn = document.getElementById('stop-audio');
  const clearAudioBtn = document.getElementById('clear-audio');
  const audioSourceBadge = document.getElementById('audio-source-badge');
  const audioStatusEl = document.getElementById('audio-status');
  const dailyAudioStatusEl = document.getElementById('daily-audio-status');
  const dailyAudioPillEl = document.getElementById('daily-audio-pill');

  let isMuted = localStorage.getItem(STORAGE_KEYS.muted) === 'true';
  let customAudio = loadJSON(STORAGE_KEYS.audio, null); // { name, dataUrl }
  let runtimeAudioUrl = customAudio ? customAudio.dataUrl : null;
  let lastPlayedAudioDate = localStorage.getItem(STORAGE_KEYS.lastPlayedAudioDate) || '';
  let localBismillahAvailable = false;
  let activeAudioEl = null;

  function hasPlayedOpeningAudioToday() {
    return lastPlayedAudioDate === currentDateStr;
  }

  function setPlayingUI(isPlaying) {
    stopAudioBtn.hidden = !isPlaying;
  }

  function stopOpeningAudio() {
    if (activeAudioEl) {
      try {
        activeAudioEl.onended = null;
        activeAudioEl.onerror = null;
        activeAudioEl.pause();
        activeAudioEl.currentTime = 0;
      } catch {
        // Ignore audio stop errors
      }
      activeAudioEl = null;
    }
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore speech cancel errors
      }
    }
    setPlayingUI(false);
  }

  function renderDailyAudioStatus() {
    const playedToday = hasPlayedOpeningAudioToday();
    if (playedToday) {
      dailyAudioStatusEl.textContent = t('dailyAudioPlayed');
      dailyAudioStatusEl.classList.remove('ready');
      dailyAudioPillEl.textContent = t('dailyAudioPlayedPill');
      dailyAudioPillEl.classList.remove('ready');
    } else {
      dailyAudioStatusEl.textContent = t('dailyAudioReady');
      dailyAudioStatusEl.classList.add('ready');
      dailyAudioPillEl.textContent = t('dailyAudioReadyPill');
      dailyAudioPillEl.classList.add('ready');
    }
  }

  function renderMuteButton() {
    muteBtn.textContent = isMuted ? '🔇' : '🔊';
    muteBtn.classList.toggle('muted-state', isMuted);
    muteBtn.setAttribute('aria-pressed', String(isMuted));
    muteBtn.title = isMuted ? t('unmuteTitle') : t('muteTitle');
  }

  muteBtn.addEventListener('click', () => {
    isMuted = !isMuted;
    localStorage.setItem(STORAGE_KEYS.muted, String(isMuted));
    if (isMuted) {
      stopOpeningAudio();
    }
    renderMuteButton();
    showToast(isMuted ? t('toastMuted') : t('toastUnmuted'));
  });

  stopAudioBtn.addEventListener('click', () => {
    stopOpeningAudio();
    showToast(t('toastAudioStopped'));
  });

  function updateAudioUI() {
    if (runtimeAudioUrl && customAudio) {
      audioSourceBadge.textContent = t('audioSourceCustom');
      audioStatusEl.textContent = t('audioStatusCustom', { name: customAudio.name });
      clearAudioBtn.hidden = false;
    } else if (localBismillahAvailable) {
      audioSourceBadge.textContent = t('audioSourceLocal');
      audioStatusEl.textContent = t('audioStatusLocal');
      clearAudioBtn.hidden = true;
    } else {
      audioSourceBadge.textContent = t('audioSourceSpeech');
      audioStatusEl.textContent = t('audioStatusSpeech');
      clearAudioBtn.hidden = true;
    }
    renderDailyAudioStatus();
  }

  async function detectLocalBismillah() {
    try {
      const res = await fetch('./bismillah.mp3', { method: 'HEAD' });
      localBismillahAvailable = res.ok;
    } catch {
      localBismillahAvailable = false;
    }
    updateAudioUI();
  }

  bismillahFileInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      const payload = { name: file.name, dataUrl };
      customAudio = payload;
      runtimeAudioUrl = dataUrl;
      const saved = saveJSON(STORAGE_KEYS.audio, payload);
      updateAudioUI();
      showToast(
        saved
          ? t('toastAudioLoaded', { name: file.name })
          : t('toastAudioLoadedNoPersist', { name: file.name })
      );
    };
    reader.readAsDataURL(file);
    bismillahFileInput.value = '';
  });

  clearAudioBtn.addEventListener('click', () => {
    stopOpeningAudio();
    customAudio = null;
    runtimeAudioUrl = null;
    localStorage.removeItem(STORAGE_KEYS.audio);
    updateAudioUI();
    showToast(t('toastAudioRemoved'));
  });

  function speakBismillahFallback() {
    if (!('speechSynthesis' in window)) {
      setPlayingUI(false);
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(BISMILLAH_PHRASE);
      const voices = window.speechSynthesis.getVoices();
      const arabicVoice =
        voices.find((v) => v.lang.toLowerCase() === 'ar-eg') ||
        voices.find((v) => v.lang.toLowerCase() === 'ar-sa') ||
        voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
      if (arabicVoice) {
        utterance.voice = arabicVoice;
        utterance.lang = arabicVoice.lang;
      } else {
        utterance.lang = 'ar-SA';
      }
      utterance.rate = 0.92;
      utterance.pitch = 1;
      utterance.onstart = () => setPlayingUI(true);
      utterance.onend = () => setPlayingUI(false);
      utterance.onerror = () => setPlayingUI(false);
      setPlayingUI(true);
      window.speechSynthesis.speak(utterance);
    } catch {
      setPlayingUI(false);
    }
  }

  if ('speechSynthesis' in window) {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.onvoiceschanged = () => {
      window.speechSynthesis.getVoices();
    };
  }

  function playOpeningAudio({ isTest = false } = {}) {
    if (isMuted) return;
    if (!isTest && hasPlayedOpeningAudioToday()) return;

    stopOpeningAudio();

    if (!isTest) {
      lastPlayedAudioDate = currentDateStr;
      localStorage.setItem(STORAGE_KEYS.lastPlayedAudioDate, lastPlayedAudioDate);
      renderDailyAudioStatus();
    }

    const src = runtimeAudioUrl || (localBismillahAvailable ? './bismillah.mp3' : null);
    if (src) {
      try {
        const audio = new Audio(src);
        activeAudioEl = audio;
        setPlayingUI(true);
        audio.onended = () => {
          if (activeAudioEl === audio) {
            activeAudioEl = null;
            setPlayingUI(false);
          }
        };
        audio.onerror = () => {
          if (activeAudioEl === audio) {
            activeAudioEl = null;
            setPlayingUI(false);
          }
        };
        audio.play().catch(() => {
          if (activeAudioEl === audio) {
            activeAudioEl = null;
          }
          speakBismillahFallback();
        });
        return;
      } catch {
        speakBismillahFallback();
        return;
      }
    }
    speakBismillahFallback();
  }

  function playEndChime() {
    if (isMuted) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const start = ctx.currentTime + i * 0.16;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.16, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.9);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.95);
      });
    } catch {
      // Ignore Web Audio errors
    }
  }

  testBismillahBtn.addEventListener('click', () => {
    if (isMuted) {
      showToast(t('toastUnmuteToTest'));
      return;
    }
    playOpeningAudio({ isTest: true });
  });

  // ==================== Automatic Daily Tracking & History ====================
  function normalizeTasks(rawTasks) {
    if (!Array.isArray(rawTasks)) return [];
    return rawTasks
      .filter((item) => item && typeof item.text === 'string' && item.text.trim().length > 0)
      .map((item) => ({
        id: item.id ? String(item.id) : uid('task'),
        text: item.text.trim(),
        done: Boolean(item.done),
        createdAt: Number(item.createdAt) || Date.now(),
      }));
  }

  function normalizeDays(rawDays) {
    const byDate = new Map();
    if (Array.isArray(rawDays)) {
      rawDays.forEach((d) => {
        if (!d || typeof d.dateStr !== 'string') return;
        const existing = byDate.get(d.dateStr);
        const sessions = Array.isArray(d.sessions) ? d.sessions : [];
        const dayTasks = normalizeTasks(d.tasks);
        if (existing) {
          existing.sessions.push(...sessions);
          existing.tasks.push(...dayTasks);
          existing.morningAzkar = Boolean(existing.morningAzkar || d.morningAzkar);
          existing.eveningAzkar = Boolean(existing.eveningAzkar || d.eveningAzkar);
        } else {
          byDate.set(d.dateStr, {
            id: d.id || `day_${d.dateStr}`,
            dateStr: d.dateStr,
            sessions: [...sessions],
            tasks: [...dayTasks],
            morningAzkar: Boolean(d.morningAzkar),
            eveningAzkar: Boolean(d.eveningAzkar),
          });
        }
      });
    }
    const list = Array.from(byDate.values());
    list.forEach((d) => {
      d.sessions.sort((a, b) => (a.startTime || 0) - (b.startTime || 0));
    });
    list.sort((a, b) => b.dateStr.localeCompare(a.dateStr));
    return list;
  }

  let days = normalizeDays(loadJSON(STORAGE_KEYS.days, []));
  const expandedDayIds = new Set();

  function saveDays() {
    days.sort((a, b) => b.dateStr.localeCompare(a.dateStr));
    saveJSON(STORAGE_KEYS.days, days);
  }

  function ensureDayForDate(dateStr) {
    let day = days.find((d) => d.dateStr === dateStr);
    if (!day) {
      day = {
        id: `day_${dateStr}`,
        dateStr,
        sessions: [],
        tasks: [],
        morningAzkar: false,
        eveningAzkar: false,
      };
      days.unshift(day);
      saveDays();
    } else {
      if (!Array.isArray(day.tasks)) day.tasks = [];
      if (typeof day.morningAzkar !== 'boolean') day.morningAzkar = Boolean(day.morningAzkar);
      if (typeof day.eveningAzkar !== 'boolean') day.eveningAzkar = Boolean(day.eveningAzkar);
    }
    return day;
  }

  function getTodayDay() {
    const today = ensureDayForDate(currentDateStr);
    if (expandedDayIds.size === 0) {
      expandedDayIds.add(today.id);
    }
    return today;
  }

  (function migrateLegacyTasks() {
    const legacy = loadJSON(STORAGE_KEYS.tasks, null);
    if (Array.isArray(legacy) && legacy.length > 0) {
      const today = getTodayDay();
      const migrated = normalizeTasks(
        legacy.map((item) => ({
          id: uid('task'),
          text: item.text,
          done: item.done,
          createdAt: Number(item.id) || Date.now(),
        }))
      );
      today.tasks.push(...migrated);
      saveDays();
      localStorage.removeItem(STORAGE_KEYS.tasks);
    }
  })();

  function getDayTotalSeconds(day) {
    return day.sessions.reduce((sum, s) => sum + (Number(s.durationSeconds) || 0), 0);
  }

  function logSessionForLocalDate({ startTime, endTime, durationSeconds, label }) {
    checkDateRollover();
    const targetDateStr = getLocalDateStr(new Date(endTime));
    const targetDay = ensureDayForDate(targetDateStr);
    targetDay.sessions.push({
      id: uid('sess'),
      startTime,
      endTime,
      durationSeconds: Math.max(1, Math.round(durationSeconds)),
      label: (label || '').trim(),
    });
    expandedDayIds.add(targetDay.id);
    saveDays();
    renderAllDayViews();
  }

  // ==================== Live Midnight Rollover (12:00:00 AM Local) ====================
  let midnightTimeout = null;

  function scheduleNextMidnightCheck() {
    clearTimeout(midnightTimeout);
    const now = new Date();
    const nextMidnight = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1,
      0, 0, 0, 50
    );
    const msUntilMidnight = Math.max(1000, nextMidnight.getTime() - now.getTime());
    midnightTimeout = setTimeout(() => {
      checkDateRollover();
      scheduleNextMidnightCheck();
    }, msUntilMidnight);
  }

  function checkDateRollover() {
    const nowDateStr = getLocalDateStr();
    if (nowDateStr === currentDateStr) return;

    currentDateStr = nowDateStr;
    const newToday = ensureDayForDate(currentDateStr);
    expandedDayIds.add(newToday.id);
    checkedAzkarIds.clear();
    autoArchiveFinishedWeeks();
    renderAllDayViews();
    renderDailyAudioStatus();
    renderAzkarQuickStatus();
    if (!azkarSheetBackdrop.hidden) renderAzkarSheet();
    scheduleNextMidnightCheck();
  }

  scheduleNextMidnightCheck();
  setInterval(checkDateRollover, 5000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      checkDateRollover();
    }
  });

  // ==================== Tabs ====================
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabPanels = {
    focus: document.getElementById('tab-focus'),
    history: document.getElementById('tab-history'),
    reports: document.getElementById('tab-reports'),
  };

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      tabBtns.forEach((b) => {
        const isTarget = b.dataset.tab === target;
        b.classList.toggle('active', isTarget);
        b.setAttribute('aria-selected', String(isTarget));
      });
      Object.entries(tabPanels).forEach(([key, panel]) => {
        panel.hidden = key !== target;
        panel.classList.toggle('active', key === target);
      });
    });
  });

  // ==================== Active Day Banner & History Rendering ====================
  const activeDayTitleEl = document.getElementById('active-day-title');
  const activeDayStatsEl = document.getElementById('active-day-stats');
  const historyBadgeEl = document.getElementById('history-badge');
  const overallStatsEl = document.getElementById('overall-stats');
  const daysListEl = document.getElementById('days-list');

  function renderActiveDayBanner() {
    const today = getTodayDay();
    activeDayTitleEl.textContent = formatDayDate(today.dateStr);

    const totalSec = getDayTotalSeconds(today);
    const count = today.sessions.length;
    activeDayStatsEl.textContent = `${t('todayTotalPrefix')}: ${formatTotalDuration(totalSec)} · ${formatSessionCount(count)}`;
    historyBadgeEl.textContent = String(count);
  }

  function deletePastDay(dateStr) {
    if (dateStr === currentDateStr) return;
    const target = days.find((d) => d.dateStr === dateStr);
    if (!target) return;
    expandedDayIds.delete(target.id);
    days = days.filter((d) => d.dateStr !== dateStr);
    saveDays();
    renderAllDayViews();
    showToast(t('toastDayDeleted'));
  }

  function clearTodayData() {
    const today = getTodayDay();
    today.sessions = [];
    today.tasks = [];
    today.morningAzkar = false;
    today.eveningAzkar = false;
    saveDays();
    renderAllDayViews();
    showToast(t('toastTodayCleared'));
  }

  // ==================== Daily Morning & Evening Azkar Check ====================
  const dailyAzkarBadgeEl = document.getElementById('daily-azkar-badge');
  const dailyAzkarStatusTextEl = document.getElementById('daily-azkar-status-text');
  const toggleMorningAzkarBtn = document.getElementById('toggle-morning-azkar');
  const toggleEveningAzkarBtn = document.getElementById('toggle-evening-azkar');
  const morningAzkarStateEl = document.getElementById('morning-azkar-state');
  const eveningAzkarStateEl = document.getElementById('evening-azkar-state');

  function toggleDayAzkar(dateStr, period, announce = false) {
    if (dateStr === currentDateStr) checkDateRollover();
    const day = ensureDayForDate(dateStr);
    const key = period === 'morning' ? 'morningAzkar' : 'eveningAzkar';
    day[key] = !day[key];
    saveDays();
    renderAllDayViews();

    if (announce && day[key]) {
      if (day.morningAzkar && day.eveningAzkar) {
        showToast(t('toastBothAzkarDone'));
      } else {
        showToast(period === 'morning' ? t('toastMorningAzkarDone') : t('toastEveningAzkarDone'));
      }
    }
  }

  function renderDailyAzkarCard() {
    if (!toggleMorningAzkarBtn || !toggleEveningAzkarBtn) return;
    const today = getTodayDay();
    const morningDone = Boolean(today.morningAzkar);
    const eveningDone = Boolean(today.eveningAzkar);
    const doneCount = (morningDone ? 1 : 0) + (eveningDone ? 1 : 0);

    dailyAzkarBadgeEl.textContent = `${doneCount}/2`;
    dailyAzkarBadgeEl.classList.toggle('all-done', doneCount === 2);

    if (doneCount === 2) {
      dailyAzkarStatusTextEl.textContent = t('dailyAzkarStatusBothDone');
    } else if (doneCount === 0) {
      dailyAzkarStatusTextEl.textContent = t('dailyAzkarStatusNone');
    } else if (!morningDone) {
      dailyAzkarStatusTextEl.textContent = t('dailyAzkarStatusMorningLeft');
    } else {
      dailyAzkarStatusTextEl.textContent = t('dailyAzkarStatusEveningLeft');
    }

    toggleMorningAzkarBtn.classList.toggle('checked', morningDone);
    toggleMorningAzkarBtn.setAttribute('aria-pressed', String(morningDone));
    morningAzkarStateEl.textContent = morningDone ? t('azkarStateRead') : t('azkarStateUnread');

    toggleEveningAzkarBtn.classList.toggle('checked', eveningDone);
    toggleEveningAzkarBtn.setAttribute('aria-pressed', String(eveningDone));
    eveningAzkarStateEl.textContent = eveningDone ? t('azkarStateRead') : t('azkarStateUnread');
  }

  if (toggleMorningAzkarBtn) {
    toggleMorningAzkarBtn.addEventListener('click', () => {
      toggleDayAzkar(currentDateStr, 'morning', true);
    });
  }
  if (toggleEveningAzkarBtn) {
    toggleEveningAzkarBtn.addEventListener('click', () => {
      toggleDayAzkar(currentDateStr, 'evening', true);
    });
  }

  const TRASH_ICON_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>';

  function renderHistory() {
    getTodayDay();

    const totalDays = days.length;
    const totalSessions = days.reduce((sum, d) => sum + d.sessions.length, 0);
    const totalSeconds = days.reduce((sum, d) => sum + getDayTotalSeconds(d), 0);

    overallStatsEl.innerHTML = '';
    const statItems = [
      `${t('overallDays')}: <strong>${totalDays}</strong>`,
      `${t('overallSessions')}: <strong>${totalSessions}</strong>`,
      `${t('overallTime')}: <strong>${formatTotalDuration(totalSeconds)}</strong>`,
    ];
    statItems.forEach((html) => {
      const span = document.createElement('span');
      span.innerHTML = html;
      overallStatsEl.appendChild(span);
    });

    daysListEl.innerHTML = '';
    days.forEach((day) => {
      const isToday = day.dateStr === currentDateStr;
      const isExpanded = expandedDayIds.has(day.id);
      const totalSec = getDayTotalSeconds(day);
      const count = day.sessions.length;
      const dayTasks = Array.isArray(day.tasks) ? day.tasks : [];
      const doneTasks = dayTasks.filter((item) => item.done).length;

      const card = document.createElement('article');
      card.className = `day-card${isToday ? ' active-day' : ''}${isExpanded ? ' expanded' : ''}`;

      const headerEl = document.createElement('div');
      headerEl.className = 'day-card-header';
      headerEl.setAttribute('role', 'button');
      headerEl.setAttribute('tabindex', '0');
      headerEl.setAttribute('aria-expanded', String(isExpanded));

      const mainDiv = document.createElement('div');
      mainDiv.className = 'day-card-main';

      const titleRow = document.createElement('div');
      titleRow.className = 'day-card-title-row';

      const titleEl = document.createElement('span');
      titleEl.className = 'day-card-title';
      titleEl.textContent = formatDayDate(day.dateStr);
      titleRow.appendChild(titleEl);

      if (isToday) {
        const badge = document.createElement('span');
        badge.className = 'day-badge';
        badge.textContent = t('todayBadge');
        titleRow.appendChild(badge);
      }

      const metaDiv = document.createElement('div');
      metaDiv.className = 'day-card-meta';
      const azkarDoneCount = (day.morningAzkar ? 1 : 0) + (day.eveningAzkar ? 1 : 0);
      const tasksSummary = dayTasks.length > 0 ? ` · ${t('tasksPrefix')}: ${doneTasks}/${dayTasks.length}` : '';
      const azkarSummary = ` · ${t('azkarPrefix')}: ${azkarDoneCount}/2`;
      metaDiv.textContent = `${formatSessionCount(count)} · ${t('totalPrefix')}: ${formatTotalDuration(totalSec)}${tasksSummary}${azkarSummary}`;

      mainDiv.append(titleRow, metaDiv);

      const rightDiv = document.createElement('div');
      rightDiv.className = 'day-card-right';

      if (!isToday) {
        const deleteDayBtn = document.createElement('button');
        deleteDayBtn.type = 'button';
        deleteDayBtn.className = 'day-action-btn';
        deleteDayBtn.setAttribute('aria-label', t('deleteDayTitle'));
        deleteDayBtn.title = t('deleteDayTitle');
        deleteDayBtn.innerHTML = TRASH_ICON_SVG;
        deleteDayBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          openConfirmModal({
            title: t('deleteDayConfirmTitle'),
            message: t('deleteDayConfirmMsg', { date: formatDayDate(day.dateStr) }),
            confirmLabel: t('confirmDeleteBtn'),
            onConfirm: () => deletePastDay(day.dateStr),
          });
        });
        rightDiv.appendChild(deleteDayBtn);
      } else if (day.sessions.length > 0 || dayTasks.length > 0 || day.morningAzkar || day.eveningAzkar) {
        const clearTodayBtn = document.createElement('button');
        clearTodayBtn.type = 'button';
        clearTodayBtn.className = 'day-action-btn';
        clearTodayBtn.setAttribute('aria-label', t('clearTodayTitle'));
        clearTodayBtn.title = t('clearTodayTitle');
        clearTodayBtn.innerHTML = `${TRASH_ICON_SVG}<span>${t('clearTodayBtn')}</span>`;
        clearTodayBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          openConfirmModal({
            title: t('clearTodayConfirmTitle'),
            message: t('clearTodayConfirmMsg'),
            confirmLabel: t('confirmClearBtn'),
            onConfirm: () => clearTodayData(),
          });
        });
        rightDiv.appendChild(clearTodayBtn);
      }

      const chevron = document.createElement('span');
      chevron.className = 'chevron';
      chevron.textContent = '▼';
      rightDiv.appendChild(chevron);

      const toggleExpand = () => {
        if (expandedDayIds.has(day.id)) {
          expandedDayIds.delete(day.id);
        } else {
          expandedDayIds.add(day.id);
        }
        renderHistory();
      };

      headerEl.append(mainDiv, rightDiv);
      headerEl.addEventListener('click', toggleExpand);
      headerEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleExpand();
        }
      });

      card.appendChild(headerEl);

      if (isExpanded) {
        const body = document.createElement('div');
        body.className = 'day-card-body';

        // Subsection 0: Morning & Evening Azkar
        const azkarSection = document.createElement('div');
        azkarSection.className = 'history-subsection';

        const azkarHeader = document.createElement('div');
        azkarHeader.className = 'history-subsection-header';
        const azkarTitle = document.createElement('span');
        azkarTitle.className = 'history-subsection-title';
        azkarTitle.textContent = t('subsectionDailyAzkar');
        const azkarPill = document.createElement('span');
        azkarPill.className = `completion-badge${azkarDoneCount === 2 ? ' all-done' : ''}`;
        azkarPill.textContent = `${azkarDoneCount}/2`;
        azkarHeader.append(azkarTitle, azkarPill);
        azkarSection.appendChild(azkarHeader);

        const azkarRow = document.createElement('div');
        azkarRow.className = 'history-azkar-row';

        [
          { period: 'morning', icon: '☀️', label: t('morningAzkarLabel'), done: Boolean(day.morningAzkar) },
          { period: 'evening', icon: '🌙', label: t('eveningAzkarLabel'), done: Boolean(day.eveningAzkar) },
        ].forEach((entry) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `azkar-period-btn${entry.done ? ' checked' : ''}`;
          btn.setAttribute('aria-pressed', String(entry.done));

          const iconSpan = document.createElement('span');
          iconSpan.className = 'azkar-period-icon';
          iconSpan.setAttribute('aria-hidden', 'true');
          iconSpan.textContent = entry.icon;

          const infoSpan = document.createElement('span');
          infoSpan.className = 'azkar-period-info';
          const nameSpan = document.createElement('span');
          nameSpan.className = 'azkar-period-name';
          nameSpan.textContent = entry.label;
          const stateSpan = document.createElement('span');
          stateSpan.className = 'azkar-period-state';
          stateSpan.textContent = entry.done ? t('azkarStateRead') : t('azkarStateUnread');
          infoSpan.append(nameSpan, stateSpan);

          const chkSpan = document.createElement('span');
          chkSpan.className = 'azkar-period-check';
          chkSpan.setAttribute('aria-hidden', 'true');
          chkSpan.textContent = '✓';

          btn.append(iconSpan, infoSpan, chkSpan);
          btn.addEventListener('click', () => toggleDayAzkar(day.dateStr, entry.period, false));
          azkarRow.appendChild(btn);
        });

        azkarSection.appendChild(azkarRow);
        body.appendChild(azkarSection);

        // Subsection 1: Study Sessions
        const sessionsSection = document.createElement('div');
        sessionsSection.className = 'history-subsection';

        const sessionsHeader = document.createElement('div');
        sessionsHeader.className = 'history-subsection-header';
        const sessionsTitle = document.createElement('span');
        sessionsTitle.className = 'history-subsection-title';
        sessionsTitle.textContent = t('subsectionSessions');
        const sessionsPill = document.createElement('span');
        sessionsPill.className = 'completion-badge';
        sessionsPill.textContent = String(day.sessions.length);
        sessionsHeader.append(sessionsTitle, sessionsPill);
        sessionsSection.appendChild(sessionsHeader);

        if (!day.sessions.length) {
          const empty = document.createElement('p');
          empty.className = 'empty-state';
          empty.textContent = t('emptyDaySessions');
          sessionsSection.appendChild(empty);
        } else {
          const ul = document.createElement('ul');
          ul.className = 'session-timeline';

          day.sessions.forEach((sess, idx) => {
            const li = document.createElement('li');
            li.className = 'session-item';

            const left = document.createElement('div');
            left.className = 'session-left';

            const num = document.createElement('span');
            num.className = 'session-num';
            num.textContent = `#${idx + 1}`;

            const details = document.createElement('div');
            details.className = 'session-details';

            const labelEl = document.createElement('span');
            labelEl.className = 'session-label';
            labelEl.setAttribute('dir', 'auto');
            labelEl.textContent = sess.label || t('defaultSessionName', { num: idx + 1 });

            const timeRange = document.createElement('span');
            timeRange.className = 'session-time-range';
            timeRange.textContent = formatTimeRange(sess.startTime, sess.endTime);

            details.append(labelEl, timeRange);
            left.append(num, details);

            const right = document.createElement('div');
            right.className = 'session-right';

            const dur = document.createElement('span');
            dur.className = 'session-duration';
            dur.textContent = formatSessionDuration(sess.durationSeconds);

            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'delete-session-btn';
            delBtn.setAttribute('aria-label', t('deleteSessionLabel'));
            delBtn.title = t('deleteSessionLabel');
            delBtn.textContent = '✕';
            delBtn.addEventListener('click', () => {
              day.sessions = day.sessions.filter((s) => s.id !== sess.id);
              saveDays();
              renderAllDayViews();
              showToast(t('toastSessionDeleted'));
            });

            right.append(dur, delBtn);
            li.append(left, right);
            ul.appendChild(li);
          });

          sessionsSection.appendChild(ul);
        }

        body.appendChild(sessionsSection);

        // Subsection 2: Daily Tasks
        const tasksSection = document.createElement('div');
        tasksSection.className = 'history-subsection';

        const tasksHeader = document.createElement('div');
        tasksHeader.className = 'history-subsection-header';
        const tasksTitle = document.createElement('span');
        tasksTitle.className = 'history-subsection-title';
        tasksTitle.textContent = t('subsectionTasks');
        const tasksPill = document.createElement('span');
        tasksPill.className = `completion-badge${dayTasks.length > 0 && doneTasks === dayTasks.length ? ' all-done' : ''}`;
        tasksPill.textContent = `${doneTasks}/${dayTasks.length}`;
        tasksHeader.append(tasksTitle, tasksPill);
        tasksSection.appendChild(tasksHeader);

        if (!dayTasks.length) {
          const empty = document.createElement('p');
          empty.className = 'empty-state';
          empty.textContent = t('emptyDayTasks');
          tasksSection.appendChild(empty);
        } else {
          const taskUl = document.createElement('ul');
          taskUl.className = 'modern-task-list history-task-list';
          dayTasks.forEach((task) => {
            taskUl.appendChild(createTaskRow(day.dateStr, task));
          });
          tasksSection.appendChild(taskUl);
        }

        body.appendChild(tasksSection);
        card.appendChild(body);
      }

      daysListEl.appendChild(card);
    });
  }

  function renderAllDayViews() {
    renderActiveDayBanner();
    renderDailyAzkarCard();
    renderTodayTasks();
    renderPendingTasks();
    renderHistory();
    renderWeeklyReports();
    refreshFarmStats();
    syncFarm();
    syncAmbientControls();
  }

  // ==================== Timer Logic ====================
  const presetBtns = document.querySelectorAll('.preset-btn');
  const customHoursInput = document.getElementById('custom-hours');
  const customMinutesInput = document.getElementById('custom-minutes');
  const applyCustomBtn = document.getElementById('apply-custom');
  const sessionLabelInput = document.getElementById('session-label');
  const timeEl = document.getElementById('time');
  const progressBarEl = document.getElementById('progress-bar');
  const timerStatusEl = document.getElementById('timer-status');
  const startBtn = document.getElementById('start');
  const pauseBtn = document.getElementById('pause');
  const resetBtn = document.getElementById('reset');
  const finishLogBtn = document.getElementById('finish-log');

  const savedPrefs = loadJSON(STORAGE_KEYS.timerPrefs, { hours: 0, minutes: 25 });
  let configuredHours = Math.max(0, Math.min(23, Number(savedPrefs.hours) || 0));
  let configuredMinutes = Math.max(0, Math.min(59, Number(savedPrefs.minutes) || 0));
  if (configuredHours === 0 && configuredMinutes === 0) {
    configuredMinutes = 25;
  }

  let totalSeconds = configuredHours * 3600 + configuredMinutes * 60;
  let remainingSeconds = totalSeconds;
  let sessionState = 'idle'; // 'idle' | 'running' | 'paused'
  let sessionStartTime = null;
  let accumulatedMs = 0;
  let segmentStart = null;
  let tickInterval = null;

  function syncPresetHighlight() {
    const totalMins = configuredHours * 60 + configuredMinutes;
    presetBtns.forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.minutes) === totalMins);
    });
  }

  function saveTimerPrefs() {
    saveJSON(STORAGE_KEYS.timerPrefs, {
      hours: configuredHours,
      minutes: configuredMinutes,
    });
  }

  function renderTimer() {
    const display = formatTimerDisplay(remainingSeconds);
    timeEl.textContent = display;
    document.title = `${display} – ${t('appTitle')}`;

    const pct = totalSeconds > 0
      ? Math.min(100, Math.max(0, ((totalSeconds - remainingSeconds) / totalSeconds) * 100))
      : 0;
    progressBarEl.style.width = `${pct}%`;

    startBtn.disabled = sessionState === 'running';
    startBtn.textContent = sessionState === 'paused' ? t('resumeBtn') : t('startBtn');
    pauseBtn.disabled = sessionState !== 'running';
    finishLogBtn.disabled = sessionState === 'idle';

    if (sessionState === 'idle') {
      timerStatusEl.textContent = t('statusReady');
    } else if (sessionState === 'running') {
      timerStatusEl.textContent = t('statusFocusing', { time: formatClockTime(sessionStartTime) });
    } else {
      timerStatusEl.textContent = t('statusPaused', { time: formatClockTime(sessionStartTime) });
    }

    syncFarm();
    syncAmbientControls();
  }

  function setDuration(hours, minutes) {
    const h = Math.max(0, Math.min(23, Math.floor(Number(hours) || 0)));
    const m = Math.max(0, Math.min(59, Math.floor(Number(minutes) || 0)));
    if (h === 0 && m === 0) {
      showToast(t('toastMinDuration'));
      return;
    }
    configuredHours = h;
    configuredMinutes = m;
    customHoursInput.value = String(h);
    customMinutesInput.value = String(m);
    saveTimerPrefs();
    syncPresetHighlight();

    totalSeconds = h * 3600 + m * 60;
    resetTimerState();
  }

  function clearTick() {
    if (tickInterval) {
      clearInterval(tickInterval);
      tickInterval = null;
    }
  }

  function resetTimerState() {
    clearTick();
    sessionState = 'idle';
    sessionStartTime = null;
    accumulatedMs = 0;
    segmentStart = null;
    remainingSeconds = totalSeconds;
    renderTimer();
  }

  function getElapsedSeconds() {
    const runningMs = segmentStart ? Date.now() - segmentStart : 0;
    return Math.round((accumulatedMs + runningMs) / 1000);
  }

  function completeSession(completedNaturally) {
    const endTime = Date.now();
    const elapsedSec = completedNaturally
      ? totalSeconds
      : Math.min(totalSeconds, getElapsedSeconds());

    if (elapsedSec < 1) {
      showToast(t('toastNoTimeElapsed'));
      return;
    }

    const label = sessionLabelInput.value.trim();
    logSessionForLocalDate({
      startTime: sessionStartTime || endTime - elapsedSec * 1000,
      endTime,
      durationSeconds: elapsedSec,
      label,
    });

    const formatted = formatSessionDuration(elapsedSec);
    if (completedNaturally) {
      playEndChime();
      showToast(t('toastSessionComplete', { duration: formatted }));
    } else {
      showToast(t('toastSessionLogged', { duration: formatted }));
    }

    if (window.FocusFarm) window.FocusFarm.celebrate();
    resetTimerState();
  }

  function beginOrResumeSessionNow() {
    if (sessionState === 'running') return;

    const isNewSession = sessionState === 'idle';
    if (isNewSession) {
      sessionStartTime = Date.now();
      accumulatedMs = 0;
      playOpeningAudio({ isTest: false });
    }

    segmentStart = Date.now();
    sessionState = 'running';
    renderTimer();

    clearTick();
    tickInterval = setInterval(() => {
      const elapsedMs = accumulatedMs + (Date.now() - segmentStart);
      remainingSeconds = Math.max(0, totalSeconds - Math.floor(elapsedMs / 1000));
      renderTimer();
      if (elapsedMs >= totalSeconds * 1000) {
        completeSession(true);
      }
    }, 250);
  }

  function startOrResumeTimer() {
    if (sessionState === 'running') return;

    checkDateRollover();

    if (sessionState === 'idle' && shouldShowDailyAzkarGate()) {
      openAzkarSheet('gate');
      return;
    }

    beginOrResumeSessionNow();
  }

  function pauseTimer() {
    if (sessionState !== 'running') return;
    clearTick();
    if (segmentStart) {
      accumulatedMs += Date.now() - segmentStart;
      segmentStart = null;
    }
    sessionState = 'paused';
    renderTimer();
  }

  startBtn.addEventListener('click', startOrResumeTimer);
  pauseBtn.addEventListener('click', pauseTimer);
  resetBtn.addEventListener('click', resetTimerState);
  finishLogBtn.addEventListener('click', () => completeSession(false));

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mins = Number(btn.dataset.minutes);
      setDuration(Math.floor(mins / 60), mins % 60);
    });
  });

  applyCustomBtn.addEventListener('click', () => {
    setDuration(customHoursInput.value, customMinutesInput.value);
  });

  [customHoursInput, customMinutesInput].forEach((inp) => {
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        setDuration(customHoursInput.value, customMinutesInput.value);
      }
    });
  });

  customHoursInput.value = String(configuredHours);
  customMinutesInput.value = String(configuredMinutes);
  syncPresetHighlight();

  // ==================== Day-Linked Tasks & Pending Tasks ====================
  const taskForm = document.getElementById('task-form');
  const taskInput = document.getElementById('task-input');
  const todayTaskListEl = document.getElementById('today-task-list');
  const todayTasksBadgeEl = document.getElementById('today-tasks-badge');
  const todayTasksDateHintEl = document.getElementById('today-tasks-date-hint');
  const pendingTaskListEl = document.getElementById('pending-task-list');
  const pendingTasksBadgeEl = document.getElementById('pending-tasks-badge');

  function addTaskToToday(text) {
    checkDateRollover();
    const trimmed = text.trim();
    if (!trimmed) return;
    const today = getTodayDay();
    today.tasks.push({
      id: uid('task'),
      text: trimmed,
      done: false,
      createdAt: Date.now(),
    });
    saveDays();
    renderAllDayViews();
  }

  function toggleTask(dayDateStr, taskId, done) {
    const day = days.find((d) => d.dateStr === dayDateStr);
    if (!day || !Array.isArray(day.tasks)) return;
    const task = day.tasks.find((item) => item.id === taskId);
    if (!task) return;
    task.done = Boolean(done);
    saveDays();
    renderAllDayViews();
  }

  function deleteTask(dayDateStr, taskId) {
    const day = days.find((d) => d.dateStr === dayDateStr);
    if (!day || !Array.isArray(day.tasks)) return;
    day.tasks = day.tasks.filter((item) => item.id !== taskId);
    saveDays();
    renderAllDayViews();
  }

  function createTaskRow(dayDateStr, task) {
    const li = document.createElement('li');
    li.className = `task-row${task.done ? ' done' : ''}`;

    const cbWrap = document.createElement('span');
    cbWrap.className = 'task-checkbox-wrap';

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.className = 'task-checkbox';
    cb.checked = task.done;
    cb.setAttribute('aria-label', task.text);
    cb.addEventListener('change', () => {
      toggleTask(dayDateStr, task.id, cb.checked);
    });
    cbWrap.appendChild(cb);

    const span = document.createElement('span');
    span.className = 'task-text';
    span.setAttribute('dir', 'auto');
    span.textContent = task.text;

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'task-delete-btn';
    del.textContent = '✕';
    del.setAttribute('aria-label', t('deleteTaskLabel'));
    del.title = t('deleteTaskLabel');
    del.addEventListener('click', () => {
      deleteTask(dayDateStr, task.id);
    });

    li.append(cbWrap, span, del);
    return li;
  }

  function renderTodayTasks() {
    const today = getTodayDay();
    const list = today.tasks || [];
    const doneCount = list.filter((item) => item.done).length;

    todayTasksBadgeEl.textContent = `${doneCount}/${list.length}`;
    todayTasksBadgeEl.classList.toggle('all-done', list.length > 0 && doneCount === list.length);
    todayTasksDateHintEl.textContent = formatDayDate(today.dateStr);

    todayTaskListEl.innerHTML = '';
    if (!list.length) {
      const empty = document.createElement('li');
      empty.className = 'tasks-empty';
      empty.textContent = t('emptyTodayTasks');
      todayTaskListEl.appendChild(empty);
      return;
    }

    list.forEach((task) => {
      todayTaskListEl.appendChild(createTaskRow(today.dateStr, task));
    });
  }

  function renderPendingTasks() {
    const pendingItems = [];
    days.forEach((day) => {
      const dayTasks = Array.isArray(day.tasks) ? day.tasks : [];
      dayTasks.forEach((task) => {
        if (!task.done) {
          pendingItems.push({ dayDateStr: day.dateStr, task });
        }
      });
    });

    pendingItems.sort((a, b) => (b.task.createdAt || 0) - (a.task.createdAt || 0));

    pendingTasksBadgeEl.textContent = String(pendingItems.length);
    pendingTasksBadgeEl.classList.toggle('has-items', pendingItems.length > 0);
    pendingTasksBadgeEl.classList.toggle('all-done', pendingItems.length === 0);

    pendingTaskListEl.innerHTML = '';
    if (!pendingItems.length) {
      const empty = document.createElement('li');
      empty.className = 'tasks-empty caught-up';
      empty.textContent = t('emptyPendingTasks');
      pendingTaskListEl.appendChild(empty);
      return;
    }

    pendingItems.forEach(({ dayDateStr, task }) => {
      pendingTaskListEl.appendChild(createTaskRow(dayDateStr, task));
    });
  }

  taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = taskInput.value.trim();
    if (!text) return;
    addTaskToToday(text);
    taskInput.value = '';
  });

  // ==================== Weekly Reports (Sat–Thu / Optional Sat–Fri) ====================
  const includeFridayToggle = document.getElementById('include-friday-toggle');
  const previewFridayToggle = document.getElementById('preview-friday-toggle');
  const reportsListViewEl = document.getElementById('reports-list-view');
  const reportPreviewViewEl = document.getElementById('report-preview-view');
  const currentWeekSlotEl = document.getElementById('current-week-slot');
  const archivedReportsListEl = document.getElementById('archived-reports-list');
  const closeReportPreviewBtn = document.getElementById('close-report-preview');
  const downloadPdfBtn = document.getElementById('download-pdf-btn');
  const a4SheetEl = document.getElementById('a4-sheet');

  let includeFriday = localStorage.getItem(STORAGE_KEYS.includeFriday) === 'true';
  let weeklyReports = loadJSON(STORAGE_KEYS.weeklyReports, []);
  if (!Array.isArray(weeklyReports)) weeklyReports = [];
  let activePreviewTarget = null; // { type: 'live' | 'saved', weekKey: 'YYYY-MM-DD' }

  function saveWeeklyReports() {
    weeklyReports.sort((a, b) => b.weekKey.localeCompare(a.weekKey));
    saveJSON(STORAGE_KEYS.weeklyReports, weeklyReports);
  }

  function buildWeekSnapshotFromDays(satDateStr) {
    const weekDays = [];
    for (let i = 0; i < 7; i++) {
      const dateStr = addDaysToDateStr(satDateStr, i);
      const found = days.find((d) => d.dateStr === dateStr);
      weekDays.push({
        dateStr,
        sessions: found && Array.isArray(found.sessions)
          ? found.sessions.map((s) => ({ ...s }))
          : [],
        tasks: found && Array.isArray(found.tasks)
          ? found.tasks.map((item) => ({ ...item }))
          : [],
        morningAzkar: Boolean(found && found.morningAzkar),
        eveningAzkar: Boolean(found && found.eveningAzkar),
      });
    }
    return {
      weekKey: satDateStr,
      startDateStr: satDateStr,
      generatedAt: Date.now(),
      days: weekDays,
    };
  }

  function snapshotHasAnyActivity(snapshot) {
    if (!snapshot || !Array.isArray(snapshot.days)) return false;
    return snapshot.days.some(
      (d) =>
        (d.sessions && d.sessions.length > 0) ||
        (d.tasks && d.tasks.length > 0) ||
        Boolean(d.morningAzkar) ||
        Boolean(d.eveningAzkar)
    );
  }

  function autoArchiveFinishedWeeks() {
    const candidateWeekKeys = new Set();
    days.forEach((d) => {
      if (d && d.dateStr) {
        candidateWeekKeys.add(getWeekStartSaturday(d.dateStr));
      }
    });

    let changed = false;
    candidateWeekKeys.forEach((weekKey) => {
      const thursdayStr = addDaysToDateStr(weekKey, 5);
      // Automatically archive once Thursday 11:59:59 PM local time has passed
      if (currentDateStr > thursdayStr && !weeklyReports.some((r) => r.weekKey === weekKey)) {
        const snapshot = buildWeekSnapshotFromDays(weekKey);
        if (snapshotHasAnyActivity(snapshot)) {
          weeklyReports.push(snapshot);
          changed = true;
        }
      }
    });

    if (changed) {
      saveWeeklyReports();
    }
  }

  function saveOrUpdateWeekSnapshot(weekKey, isUpdate = false) {
    const snapshot = buildWeekSnapshotFromDays(weekKey);
    const idx = weeklyReports.findIndex((r) => r.weekKey === weekKey);
    if (idx >= 0) {
      weeklyReports[idx] = snapshot;
    } else {
      weeklyReports.push(snapshot);
    }
    saveWeeklyReports();
    renderWeeklyReports();
    showToast(isUpdate ? t('toastReportUpdated') : t('toastReportSaved'));
  }

  function deleteSavedReport(weekKey) {
    weeklyReports = weeklyReports.filter((r) => r.weekKey !== weekKey);
    saveWeeklyReports();
    if (activePreviewTarget && activePreviewTarget.type === 'saved' && activePreviewTarget.weekKey === weekKey) {
      closeReportPreview();
    }
    renderWeeklyReports();
    showToast(t('toastReportDeleted'));
  }

  function computeWeekMetrics(snapshot, includeFri) {
    const countDays = includeFri ? 7 : 6;
    const daySlice = (snapshot.days || []).slice(0, countDays);

    let totalSeconds = 0;
    let totalSessions = 0;
    let bestDay = null;
    const completedTasks = [];
    const unfinishedTasks = [];

    const dailyStats = daySlice.map((d) => {
      const sessions = Array.isArray(d.sessions) ? d.sessions : [];
      const dayTasks = Array.isArray(d.tasks) ? d.tasks : [];
      const sec = sessions.reduce((sum, s) => sum + (Number(s.durationSeconds) || 0), 0);
      totalSeconds += sec;
      totalSessions += sessions.length;

      if (sec > 0 && (!bestDay || sec > bestDay.seconds)) {
        bestDay = { dateStr: d.dateStr, seconds: sec };
      }

      dayTasks.forEach((item) => {
        if (item.done) completedTasks.push(item);
        else unfinishedTasks.push(item);
      });

      return {
        dateStr: d.dateStr,
        seconds: sec,
        sessions,
        tasks: dayTasks,
        morningAzkar: Boolean(d.morningAzkar),
        eveningAzkar: Boolean(d.eveningAzkar),
      };
    });

    const totalTasks = completedTasks.length + unfinishedTasks.length;
    const completionRate = totalTasks > 0 ? Math.round((completedTasks.length / totalTasks) * 100) : 0;
    const avgDailySeconds = Math.round(totalSeconds / countDays);
    const maxDaySeconds = dailyStats.reduce((mx, d) => Math.max(mx, d.seconds), 0);

    return {
      daySlice: dailyStats,
      totalSeconds,
      totalSessions,
      avgDailySeconds,
      bestDay,
      completedTasks,
      unfinishedTasks,
      totalTasks,
      completionRate,
      maxDaySeconds,
    };
  }

  function openReportPreview(type, weekKey) {
    activePreviewTarget = { type, weekKey };
    reportsListViewEl.hidden = true;
    reportPreviewViewEl.hidden = false;
    renderActiveReportPreview();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function closeReportPreview() {
    activePreviewTarget = null;
    reportPreviewViewEl.hidden = true;
    reportsListViewEl.hidden = false;
  }

  function renderActiveReportPreview() {
    if (!activePreviewTarget) return;

    const snapshot =
      activePreviewTarget.type === 'saved'
        ? weeklyReports.find((r) => r.weekKey === activePreviewTarget.weekKey)
        : buildWeekSnapshotFromDays(activePreviewTarget.weekKey);

    if (!snapshot) {
      closeReportPreview();
      return;
    }

    const metrics = computeWeekMetrics(snapshot, includeFriday);
    const rangeText = formatWeekRange(snapshot.weekKey, includeFriday);
    const reportDateText = formatDayDate(getLocalDateStr(new Date(snapshot.generatedAt || Date.now())));
    const isLive = activePreviewTarget.type === 'live';

    a4SheetEl.innerHTML = '';

    // 1. Header
    const header = document.createElement('header');
    header.className = 'a4-header';

    const headerLeft = document.createElement('div');
    const brand = document.createElement('div');
    brand.className = 'a4-brand';
    brand.textContent = t('appTitle');
    const title = document.createElement('h2');
    title.className = 'a4-title';
    title.textContent = t('reportDocTitle');
    const rangeEl = document.createElement('div');
    rangeEl.className = 'a4-range';
    rangeEl.textContent = rangeText;
    headerLeft.append(brand, title, rangeEl);

    const headerRight = document.createElement('div');
    headerRight.className = 'a4-meta-right';
    const statusBadge = document.createElement('span');
    statusBadge.className = `report-badge${isLive ? '' : ' archived'}`;
    statusBadge.textContent = isLive ? t('currentWeekBadge') : t('savedSnapshotBadge');
    const dateLine = document.createElement('span');
    dateLine.textContent = `${t('reportDateLabel')}: ${reportDateText}`;
    headerRight.append(statusBadge, dateLine);

    header.append(headerLeft, headerRight);
    a4SheetEl.appendChild(header);

    // 2. KPI Grid
    const kpiGrid = document.createElement('section');
    kpiGrid.className = 'report-kpi-grid';
    const kpis = [
      { label: t('kpiTotalTime'), value: formatTotalDuration(metrics.totalSeconds) },
      { label: t('kpiTotalSessions'), value: String(metrics.totalSessions) },
      { label: t('kpiAvgDaily'), value: formatTotalDuration(metrics.avgDailySeconds) },
      {
        label: t('kpiBestDay'),
        value: metrics.bestDay ? formatShortWeekday(metrics.bestDay.dateStr) : '—',
        sub: metrics.bestDay ? formatTotalDuration(metrics.bestDay.seconds) : '',
      },
    ];
    kpis.forEach((k) => {
      const box = document.createElement('div');
      box.className = 'report-kpi-box';
      const lbl = document.createElement('div');
      lbl.className = 'report-kpi-label';
      lbl.textContent = k.label;
      const val = document.createElement('div');
      val.className = 'report-kpi-value';
      val.textContent = k.value;
      box.append(lbl, val);
      if (k.sub) {
        const sub = document.createElement('div');
        sub.className = 'report-kpi-sub';
        sub.textContent = k.sub;
        box.appendChild(sub);
      }
      kpiGrid.appendChild(box);
    });
    a4SheetEl.appendChild(kpiGrid);

    // 3. Tasks Overview + Pure CSS Vertical Bar Chart
    const overviewRow = document.createElement('section');
    overviewRow.className = 'report-overview-row';

    // Tasks Overview Panel
    const tasksPanel = document.createElement('div');
    tasksPanel.className = 'report-panel';
    const tasksPanelTitle = document.createElement('h3');
    tasksPanelTitle.className = 'report-panel-title';
    tasksPanelTitle.textContent = t('tasksOverviewTitle');

    const taskStats = document.createElement('div');
    taskStats.className = 'report-task-stats';
    [
      { num: metrics.totalTasks, lbl: t('tasksWrittenLabel'), cls: '' },
      { num: metrics.completedTasks.length, lbl: t('tasksCompletedLabel'), cls: 'done' },
      { num: metrics.unfinishedTasks.length, lbl: t('tasksUnfinishedLabel'), cls: 'undone' },
    ].forEach((s) => {
      const cell = document.createElement('div');
      const numEl = document.createElement('div');
      numEl.className = `report-task-stat-num ${s.cls}`.trim();
      numEl.textContent = String(s.num);
      const lblEl = document.createElement('div');
      lblEl.className = 'report-task-stat-lbl';
      lblEl.textContent = s.lbl;
      cell.append(numEl, lblEl);
      taskStats.appendChild(cell);
    });

    const rateRow = document.createElement('div');
    rateRow.className = 'report-rate-row';
    const rateLbl = document.createElement('span');
    rateLbl.textContent = t('completionRateLabel');
    const rateVal = document.createElement('span');
    rateVal.textContent = `${metrics.completionRate}%`;
    rateRow.append(rateLbl, rateVal);

    const progTrack = document.createElement('div');
    progTrack.className = 'report-progress-track';
    const progFill = document.createElement('div');
    progFill.className = 'report-progress-fill';
    progFill.style.width = `${metrics.completionRate}%`;
    progTrack.appendChild(progFill);

    tasksPanel.append(tasksPanelTitle, taskStats, rateRow, progTrack);

    // Pure CSS Bar Chart Panel
    const chartPanel = document.createElement('div');
    chartPanel.className = 'report-panel';
    const chartTitle = document.createElement('h3');
    chartTitle.className = 'report-panel-title';
    chartTitle.textContent = t('dailyChartTitle');

    const chart = document.createElement('div');
    chart.className = 'report-bar-chart';
    metrics.daySlice.forEach((d) => {
      const col = document.createElement('div');
      col.className = 'report-bar-col';

      const valEl = document.createElement('div');
      valEl.className = 'report-bar-val';
      valEl.textContent = d.seconds > 0 ? formatSessionDuration(d.seconds) : '0';

      const track = document.createElement('div');
      track.className = 'report-bar-track';

      const fill = document.createElement('div');
      const pct = metrics.maxDaySeconds > 0 ? Math.round((d.seconds / metrics.maxDaySeconds) * 100) : 0;
      fill.className = `report-bar-fill${d.seconds === 0 ? ' zero' : ''}`;
      fill.style.height = `${d.seconds > 0 ? Math.max(8, pct) : 3}%`;
      track.appendChild(fill);

      const dayLbl = document.createElement('div');
      dayLbl.className = 'report-bar-day';
      dayLbl.textContent = formatShortWeekday(d.dateStr);

      col.append(valEl, track, dayLbl);
      chart.appendChild(col);
    });

    chartPanel.append(chartTitle, chart);
    overviewRow.append(tasksPanel, chartPanel);
    a4SheetEl.appendChild(overviewRow);

    // 4. Day-by-Day Breakdown
    const dayBreakdownTitle = document.createElement('h3');
    dayBreakdownTitle.className = 'report-section-title';
    dayBreakdownTitle.textContent = t('dayByDayTitle');
    a4SheetEl.appendChild(dayBreakdownTitle);

    metrics.daySlice.forEach((d) => {
      const block = document.createElement('section');
      block.className = 'report-day-block';

      const dayHead = document.createElement('div');
      dayHead.className = 'report-day-header';
      const dayName = document.createElement('span');
      dayName.className = 'report-day-name';
      dayName.textContent = formatDayDate(d.dateStr);
      const dayDur = document.createElement('span');
      dayDur.className = 'report-day-duration';
      dayDur.textContent = formatTotalDuration(d.seconds);
      dayHead.append(dayName, dayDur);
      block.appendChild(dayHead);

      const hasAzkar = Boolean(d.morningAzkar || d.eveningAzkar);
      if (d.sessions.length === 0 && d.tasks.length === 0 && !hasAzkar) {
        const empty = document.createElement('p');
        empty.className = 'report-no-activity';
        empty.textContent = t('noActivityLogged');
        block.appendChild(empty);
      } else {
        const azkarRow = document.createElement('div');
        azkarRow.className = 'report-day-azkar';
        [
          { icon: '☀️', label: t('morningAzkarLabel'), done: Boolean(d.morningAzkar) },
          { icon: '🌙', label: t('eveningAzkarLabel'), done: Boolean(d.eveningAzkar) },
        ].forEach((entry) => {
          const chip = document.createElement('span');
          chip.className = `report-azkar-chip ${entry.done ? 'done' : 'undone'}`;
          chip.textContent = `${entry.icon} ${entry.label} ${entry.done ? '✓' : '✗'}`;
          azkarRow.appendChild(chip);
        });
        block.appendChild(azkarRow);

        if (d.sessions.length > 0) {
          const sessLbl = document.createElement('div');
          sessLbl.className = 'report-sub-label';
          sessLbl.textContent = t('subsectionSessions');
          block.appendChild(sessLbl);

          const table = document.createElement('table');
          table.className = 'report-sessions-table';
          const thead = document.createElement('thead');
          const trHead = document.createElement('tr');
          [t('tableColNum'), t('tableColSubject'), t('tableColTime'), t('tableColDuration')].forEach((colText) => {
            const th = document.createElement('th');
            th.textContent = colText;
            trHead.appendChild(th);
          });
          thead.appendChild(trHead);
          table.appendChild(thead);

          const tbody = document.createElement('tbody');
          d.sessions.forEach((sess, idx) => {
            const tr = document.createElement('tr');
            const tdNum = document.createElement('td');
            tdNum.textContent = `#${idx + 1}`;
            const tdLabel = document.createElement('td');
            tdLabel.setAttribute('dir', 'auto');
            tdLabel.textContent = sess.label || t('defaultSessionName', { num: idx + 1 });
            const tdTime = document.createElement('td');
            tdTime.textContent = formatTimeRange(sess.startTime, sess.endTime);
            const tdDur = document.createElement('td');
            tdDur.textContent = formatSessionDuration(sess.durationSeconds);
            tr.append(tdNum, tdLabel, tdTime, tdDur);
            tbody.appendChild(tr);
          });
          table.appendChild(tbody);
          block.appendChild(table);
        }

        if (d.tasks.length > 0) {
          const taskLbl = document.createElement('div');
          taskLbl.className = 'report-sub-label';
          taskLbl.textContent = t('subsectionTasks');
          block.appendChild(taskLbl);

          const ul = document.createElement('ul');
          ul.className = 'report-day-tasks';
          d.tasks.forEach((item) => {
            const li = document.createElement('li');
            li.className = 'report-day-task-item';
            const txt = document.createElement('span');
            txt.setAttribute('dir', 'auto');
            txt.textContent = item.text;
            const badge = document.createElement('span');
            badge.className = `report-task-status ${item.done ? 'done' : 'undone'}`;
            badge.textContent = item.done ? t('taskDoneBadge') : t('taskNotDoneBadge');
            li.append(txt, badge);
            ul.appendChild(li);
          });
          block.appendChild(ul);
        }
      }

      a4SheetEl.appendChild(block);
    });

    // 5. Weekly Tasks Recap (Bottom Section)
    const recapTitle = document.createElement('h3');
    recapTitle.className = 'report-section-title';
    recapTitle.textContent = t('weeklyRecapTitle');
    a4SheetEl.appendChild(recapTitle);

    const recapGrid = document.createElement('section');
    recapGrid.className = 'report-recap-grid';

    const buildRecapBox = (boxClass, headingText, list, emptyText) => {
      const box = document.createElement('div');
      box.className = `report-recap-box ${boxClass}`;
      const h4 = document.createElement('h4');
      const titleSpan = document.createElement('span');
      titleSpan.textContent = headingText;
      const countSpan = document.createElement('span');
      countSpan.textContent = String(list.length);
      h4.append(titleSpan, countSpan);
      box.appendChild(h4);

      if (list.length === 0) {
        const p = document.createElement('p');
        p.className = 'report-recap-empty';
        p.textContent = emptyText;
        box.appendChild(p);
      } else {
        const ul = document.createElement('ul');
        ul.className = 'report-recap-list';
        list.forEach((item) => {
          const li = document.createElement('li');
          li.setAttribute('dir', 'auto');
          li.textContent = item.text;
          ul.appendChild(li);
        });
        box.appendChild(ul);
      }
      return box;
    };

    recapGrid.append(
      buildRecapBox('completed', t('completedThisWeek'), metrics.completedTasks, t('noCompletedTasks')),
      buildRecapBox('unfinished', t('unfinishedThisWeek'), metrics.unfinishedTasks, t('noUnfinishedTasks'))
    );
    a4SheetEl.appendChild(recapGrid);
  }

  function renderWeeklyReports() {
    includeFridayToggle.checked = includeFriday;
    previewFridayToggle.checked = includeFriday;

    const currentWeekKey = getWeekStartSaturday(currentDateStr);
    const liveCurrentSnapshot = buildWeekSnapshotFromDays(currentWeekKey);
    const liveMetrics = computeWeekMetrics(liveCurrentSnapshot, includeFriday);

    // Render Current Week Live Card
    currentWeekSlotEl.innerHTML = '';
    const currentCard = document.createElement('article');
    currentCard.className = 'card report-summary-card current-week';

    const curMain = document.createElement('div');
    curMain.className = 'report-summary-main';
    const curTitleRow = document.createElement('div');
    curTitleRow.className = 'report-summary-title-row';
    const curRange = document.createElement('span');
    curRange.className = 'report-summary-range';
    curRange.textContent = formatWeekRange(currentWeekKey, includeFriday);
    const curBadge = document.createElement('span');
    curBadge.className = 'report-badge';
    curBadge.textContent = t('currentWeekBadge');
    curTitleRow.append(curRange, curBadge);

    const curMeta = document.createElement('div');
    curMeta.className = 'report-summary-meta';
    curMeta.textContent = `${t('totalPrefix')}: ${formatTotalDuration(liveMetrics.totalSeconds)} · ${formatSessionCount(liveMetrics.totalSessions)} · ${t('tasksPrefix')}: ${liveMetrics.completedTasks.length}/${liveMetrics.totalTasks}`;
    curMain.append(curTitleRow, curMeta);

    const curActions = document.createElement('div');
    curActions.className = 'report-summary-actions';
    const curPreviewBtn = document.createElement('button');
    curPreviewBtn.type = 'button';
    curPreviewBtn.className = 'btn primary btn-sm';
    curPreviewBtn.textContent = t('previewReportBtn');
    curPreviewBtn.addEventListener('click', () => openReportPreview('live', currentWeekKey));
    curActions.appendChild(curPreviewBtn);

    currentCard.append(curMain, curActions);
    currentWeekSlotEl.appendChild(currentCard);

    // Collect Saved Reports + Any Unsaved Past Weeks with Data
    const savedMap = new Map(weeklyReports.map((r) => [r.weekKey, r]));
    const historyWeekKeys = new Set();
    days.forEach((d) => {
      if (d && d.dateStr) {
        const wk = getWeekStartSaturday(d.dateStr);
        if (wk !== currentWeekKey) {
          const snap = buildWeekSnapshotFromDays(wk);
          if (snapshotHasAnyActivity(snap)) {
            historyWeekKeys.add(wk);
          }
        }
      }
    });

    const allPastKeys = Array.from(new Set([...savedMap.keys(), ...historyWeekKeys]))
      .sort((a, b) => b.localeCompare(a));

    archivedReportsListEl.innerHTML = '';
    if (allPastKeys.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'card empty-state';
      empty.textContent = t('noArchivedReports');
      archivedReportsListEl.appendChild(empty);
    } else {
      allPastKeys.forEach((weekKey) => {
        const isSaved = savedMap.has(weekKey);
        const snapshot = isSaved ? savedMap.get(weekKey) : buildWeekSnapshotFromDays(weekKey);
        const metrics = computeWeekMetrics(snapshot, includeFriday);
        const hasLiveHistoryData = historyWeekKeys.has(weekKey);

        const card = document.createElement('article');
        card.className = 'card report-summary-card';

        const main = document.createElement('div');
        main.className = 'report-summary-main';
        const titleRow = document.createElement('div');
        titleRow.className = 'report-summary-title-row';
        const range = document.createElement('span');
        range.className = 'report-summary-range';
        range.textContent = formatWeekRange(weekKey, includeFriday);
        const badge = document.createElement('span');
        badge.className = `report-badge ${isSaved ? 'archived' : 'unsaved'}`;
        badge.textContent = isSaved ? t('savedSnapshotBadge') : t('unsavedWeekBadge');
        titleRow.append(range, badge);

        const meta = document.createElement('div');
        meta.className = 'report-summary-meta';
        meta.textContent = `${t('totalPrefix')}: ${formatTotalDuration(metrics.totalSeconds)} · ${formatSessionCount(metrics.totalSessions)} · ${t('tasksPrefix')}: ${metrics.completedTasks.length}/${metrics.totalTasks}`;
        main.append(titleRow, meta);

        const actions = document.createElement('div');
        actions.className = 'report-summary-actions';

        const prevBtn = document.createElement('button');
        prevBtn.type = 'button';
        prevBtn.className = 'btn btn-sm';
        prevBtn.textContent = t('previewReportBtn');
        prevBtn.addEventListener('click', () => openReportPreview(isSaved ? 'saved' : 'live', weekKey));
        actions.appendChild(prevBtn);

        if (!isSaved) {
          const genBtn = document.createElement('button');
          genBtn.type = 'button';
          genBtn.className = 'btn primary btn-sm';
          genBtn.textContent = t('generateReportBtn');
          genBtn.addEventListener('click', () => saveOrUpdateWeekSnapshot(weekKey, false));
          actions.appendChild(genBtn);
        } else {
          if (hasLiveHistoryData) {
            const updBtn = document.createElement('button');
            updBtn.type = 'button';
            updBtn.className = 'btn btn-sm';
            updBtn.textContent = t('updateReportBtn');
            updBtn.addEventListener('click', () => saveOrUpdateWeekSnapshot(weekKey, true));
            actions.appendChild(updBtn);
          }

          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'day-action-btn';
          delBtn.setAttribute('aria-label', t('deleteReportTitle'));
          delBtn.title = t('deleteReportTitle');
          delBtn.innerHTML = TRASH_ICON_SVG;
          delBtn.addEventListener('click', () => {
            openConfirmModal({
              title: t('deleteReportConfirmTitle'),
              message: t('deleteReportConfirmMsg', { range: formatWeekRange(weekKey, includeFriday) }),
              confirmLabel: t('confirmDeleteReportBtn'),
              onConfirm: () => deleteSavedReport(weekKey),
            });
          });
          actions.appendChild(delBtn);
        }

        card.append(main, actions);
        archivedReportsListEl.appendChild(card);
      });
    }

    if (activePreviewTarget) {
      renderActiveReportPreview();
    }
  }

  function handleIncludeFridayChange(checked) {
    includeFriday = Boolean(checked);
    localStorage.setItem(STORAGE_KEYS.includeFriday, String(includeFriday));
    renderWeeklyReports();
  }

  includeFridayToggle.addEventListener('change', (e) => handleIncludeFridayChange(e.target.checked));
  previewFridayToggle.addEventListener('change', (e) => handleIncludeFridayChange(e.target.checked));
  closeReportPreviewBtn.addEventListener('click', closeReportPreview);

  downloadPdfBtn.addEventListener('click', () => {
    if (!activePreviewTarget) return;
    const prevTitle = document.title;
    document.title = `Work-Focus-Weekly-Report-${activePreviewTarget.weekKey}`;
    window.print();
    setTimeout(() => {
      document.title = prevTitle;
    }, 300);
  });

  // ==================== Daily Opening Azkar & Duas Bottom Sheet ====================
  const openAzkarBtn = document.getElementById('open-azkar-btn');
  const azkarQuickStatusEl = document.getElementById('azkar-quick-status');
  const azkarSheetBackdrop = document.getElementById('azkar-sheet-backdrop');
  const azkarProgressBadgeEl = document.getElementById('azkar-progress-badge');
  const azkarProgressTrackEl = document.getElementById('azkar-progress-track');
  const azkarProgressFillEl = document.getElementById('azkar-progress-fill');
  const azkarManageToggleBtn = document.getElementById('azkar-manage-toggle');
  const azkarCloseBtn = document.getElementById('azkar-close-btn');
  const azkarAddForm = document.getElementById('azkar-add-form');
  const azkarNewInput = document.getElementById('azkar-new-input');
  const azkarRestoreBtn = document.getElementById('azkar-restore-btn');
  const azkarCardsListEl = document.getElementById('azkar-cards-list');
  const azkarFooterHintEl = document.getElementById('azkar-footer-hint');
  const azkarGateActionsEl = document.getElementById('azkar-gate-actions');
  const azkarBrowseActionsEl = document.getElementById('azkar-browse-actions');
  const azkarSkipBtn = document.getElementById('azkar-skip-btn');
  const azkarDoneStartBtn = document.getElementById('azkar-done-start-btn');
  const azkarBrowseCloseBtn = document.getElementById('azkar-browse-close-btn');

  function createDefaultAzkarObjects() {
    return DEFAULT_AZKAR.map((text, idx) => ({
      id: `azkar_def_${idx + 1}`,
      text,
    }));
  }

  function loadAzkarList() {
    const raw = localStorage.getItem(STORAGE_KEYS.azkarList);
    if (raw === null) {
      const defaults = createDefaultAzkarObjects();
      saveJSON(STORAGE_KEYS.azkarList, defaults);
      return defaults;
    }
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return createDefaultAzkarObjects();
      return parsed
        .filter((item) => item && typeof item.text === 'string' && item.text.trim().length > 0)
        .map((item) => ({
          id: item.id ? String(item.id) : uid('azkar'),
          text: item.text.trim(),
        }));
    } catch {
      return createDefaultAzkarObjects();
    }
  }

  let azkarList = loadAzkarList();
  let lastDailyAzkarDate = localStorage.getItem(STORAGE_KEYS.lastDailyAzkarDate) || '';
  const checkedAzkarIds = new Set();
  let azkarSheetMode = 'browse'; // 'gate' | 'browse'
  let isAzkarManageMode = false;

  function saveAzkarList() {
    saveJSON(STORAGE_KEYS.azkarList, azkarList);
  }

  function hasArabicText(str) {
    return /[\u0600-\u06FF]/.test(str);
  }

  function shouldShowDailyAzkarGate() {
    return lastDailyAzkarDate !== currentDateStr && azkarList.length > 0;
  }

  function renderAzkarQuickStatus() {
    const doneToday = lastDailyAzkarDate === currentDateStr;
    azkarQuickStatusEl.textContent = doneToday ? t('azkarQuickDone') : t('azkarQuickReady');
    azkarQuickStatusEl.classList.toggle('done', doneToday);
  }

  function renderAzkarSheet() {
    const total = azkarList.length;
    // Prune checked IDs that no longer exist
    const validIds = new Set(azkarList.map((item) => item.id));
    Array.from(checkedAzkarIds).forEach((id) => {
      if (!validIds.has(id)) checkedAzkarIds.delete(id);
    });
    const checkedCount = checkedAzkarIds.size;
    const allChecked = total === 0 || checkedCount >= total;

    azkarProgressBadgeEl.textContent = `${checkedCount} / ${total}`;
    azkarProgressBadgeEl.classList.toggle('all-done', total > 0 && allChecked);
    const pct = total > 0 ? Math.round((checkedCount / total) * 100) : 0;
    azkarProgressFillEl.style.width = `${pct}%`;
    azkarProgressTrackEl.hidden = isAzkarManageMode;

    azkarManageToggleBtn.textContent = isAzkarManageMode
      ? t('azkarDoneManageBtn')
      : t('azkarManageBtn');
    azkarAddForm.hidden = !isAzkarManageMode;

    // Render cards
    azkarCardsListEl.innerHTML = '';
    if (total === 0) {
      const empty = document.createElement('li');
      empty.className = 'tasks-empty';
      empty.textContent = t('azkarEmptyList');
      azkarCardsListEl.appendChild(empty);
    } else {
      azkarList.forEach((item) => {
        const isChecked = checkedAzkarIds.has(item.id);
        const li = document.createElement('li');
        li.className = `azkar-card${!isAzkarManageMode && isChecked ? ' checked' : ''}${isAzkarManageMode ? ' manage-mode' : ''}`;

        if (!isAzkarManageMode) {
          li.setAttribute('role', 'checkbox');
          li.setAttribute('aria-checked', String(isChecked));
          li.setAttribute('tabindex', '0');

          const indicator = document.createElement('span');
          indicator.className = 'azkar-check-indicator';
          indicator.setAttribute('aria-hidden', 'true');
          indicator.textContent = '✓';

          const p = document.createElement('p');
          p.className = 'azkar-card-text';
          p.setAttribute('dir', hasArabicText(item.text) ? 'rtl' : 'auto');
          p.textContent = item.text;

          const toggleItem = () => {
            if (checkedAzkarIds.has(item.id)) checkedAzkarIds.delete(item.id);
            else checkedAzkarIds.add(item.id);
            renderAzkarSheet();
          };

          li.addEventListener('click', toggleItem);
          li.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              toggleItem();
            }
          });

          li.append(indicator, p);
        } else {
          const p = document.createElement('p');
          p.className = 'azkar-card-text';
          p.setAttribute('dir', hasArabicText(item.text) ? 'rtl' : 'auto');
          p.textContent = item.text;

          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'day-action-btn azkar-delete-btn';
          delBtn.setAttribute('aria-label', t('azkarDeleteItemLabel'));
          delBtn.title = t('azkarDeleteItemLabel');
          delBtn.innerHTML = TRASH_ICON_SVG;
          delBtn.addEventListener('click', () => {
            azkarList = azkarList.filter((z) => z.id !== item.id);
            checkedAzkarIds.delete(item.id);
            saveAzkarList();
            renderAzkarSheet();
            showToast(t('toastAzkarDeleted'));
          });

          li.append(p, delBtn);
        }

        azkarCardsListEl.appendChild(li);
      });
    }

    // Footer state
    if (azkarSheetMode === 'gate') {
      azkarGateActionsEl.hidden = false;
      azkarBrowseActionsEl.hidden = true;
      azkarDoneStartBtn.disabled = !allChecked;
      if (isAzkarManageMode) {
        azkarFooterHintEl.textContent = t('azkarHintManage');
      } else {
        azkarFooterHintEl.textContent = allChecked ? t('azkarHintReady') : t('azkarHintCheckAll');
      }
    } else {
      azkarGateActionsEl.hidden = true;
      azkarBrowseActionsEl.hidden = false;
      azkarFooterHintEl.textContent = isAzkarManageMode ? t('azkarHintManage') : '';
    }
  }

  function openAzkarSheet(mode = 'browse') {
    checkDateRollover();
    azkarSheetMode = mode;
    isAzkarManageMode = false;
    if (mode === 'gate') {
      checkedAzkarIds.clear();
    }
    azkarSheetBackdrop.hidden = false;
    document.body.style.overflow = 'hidden';
    renderAzkarSheet();
  }

  function closeAzkarSheet() {
    azkarSheetBackdrop.hidden = true;
    document.body.style.overflow = isFarmExpanded ? 'hidden' : '';
    isAzkarManageMode = false;
  }

  function completeDailyAzkarAndStart() {
    lastDailyAzkarDate = currentDateStr;
    localStorage.setItem(STORAGE_KEYS.lastDailyAzkarDate, lastDailyAzkarDate);
    closeAzkarSheet();
    renderAzkarQuickStatus();
    beginOrResumeSessionNow();
  }

  openAzkarBtn.addEventListener('click', () => openAzkarSheet('browse'));
  azkarCloseBtn.addEventListener('click', closeAzkarSheet);
  azkarBrowseCloseBtn.addEventListener('click', closeAzkarSheet);
  azkarSheetBackdrop.addEventListener('click', (e) => {
    if (e.target === azkarSheetBackdrop) closeAzkarSheet();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && confirmModalEl.hidden && !azkarSheetBackdrop.hidden) {
      closeAzkarSheet();
    }
  });

  azkarManageToggleBtn.addEventListener('click', () => {
    isAzkarManageMode = !isAzkarManageMode;
    renderAzkarSheet();
    if (isAzkarManageMode) azkarNewInput.focus();
  });

  azkarAddForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = azkarNewInput.value.trim();
    if (!text) return;
    azkarList.push({ id: uid('azkar'), text });
    azkarNewInput.value = '';
    saveAzkarList();
    renderAzkarSheet();
    showToast(t('toastAzkarAdded'));
  });

  azkarRestoreBtn.addEventListener('click', () => {
    openConfirmModal({
      title: t('azkarRestoreConfirmTitle'),
      message: t('azkarRestoreConfirmMsg'),
      confirmLabel: t('azkarRestoreConfirmBtn'),
      onConfirm: () => {
        azkarList = createDefaultAzkarObjects();
        checkedAzkarIds.clear();
        saveAzkarList();
        renderAzkarSheet();
        showToast(t('toastAzkarRestored'));
      },
    });
  });

  azkarSkipBtn.addEventListener('click', completeDailyAzkarAndStart);
  azkarDoneStartBtn.addEventListener('click', () => {
    if (azkarDoneStartBtn.disabled) return;
    completeDailyAzkarAndStart();
  });

  // ==================== Focus Farm Integration ====================
  const FARM_LIFETIME_KEY = 'focus_farm_lifetime_max';
  let farmLifetimeSeconds = Number(localStorage.getItem(FARM_LIFETIME_KEY)) || 0;
  let farmStreak = 0;

  function computeStudyStreak() {
    const studied = new Set(
      days.filter((d) => Array.isArray(d.sessions) && d.sessions.length > 0).map((d) => d.dateStr)
    );
    // An unfinished today doesn't break the streak; count back from yesterday instead
    let cursor = studied.has(currentDateStr) ? currentDateStr : addDaysToDateStr(currentDateStr, -1);
    let count = 0;
    while (studied.has(cursor)) {
      count++;
      cursor = addDaysToDateStr(cursor, -1);
    }
    return count;
  }

  function refreshFarmStats() {
    const loggedSeconds = days.reduce((sum, d) => sum + getDayTotalSeconds(d), 0);
    // High-water mark: the farm never shrinks, even if days are deleted later
    if (loggedSeconds > farmLifetimeSeconds) {
      farmLifetimeSeconds = loggedSeconds;
      localStorage.setItem(FARM_LIFETIME_KEY, String(Math.round(farmLifetimeSeconds)));
    }
    farmStreak = computeStudyStreak();
  }

  function syncFarm() {
    if (!window.FocusFarm) return;
    window.FocusFarm.update({
      lifetimeSeconds: farmLifetimeSeconds,
      liveSeconds: sessionState === 'idle' ? 0 : Math.min(totalSeconds, getElapsedSeconds()),
      streak: farmStreak,
      timerState: sessionState,
    });
  }

  // ==================== Expanded & Fullscreen Focus Farm Mode ====================
  const farmCardEl = document.getElementById('farm-card');
  const farmExpandBtn = document.getElementById('farm-expand-btn');
  const farmPeekPillEl = document.getElementById('farm-peek-pill');
  const farmPeekDotEl = document.getElementById('farm-peek-dot');
  const farmPeekTimeEl = document.getElementById('farm-peek-time');
  const farmAmbientHudEl = document.getElementById('farm-ambient-hud');
  const farmAmbientPlayPauseBtn = document.getElementById('farm-ambient-playpause');
  const farmAmbientPeekBtn = document.getElementById('farm-ambient-peek-btn');
  const farmAmbientFsBtn = document.getElementById('farm-ambient-fs-btn');
  const farmAmbientThemeBtn = document.getElementById('farm-ambient-theme-btn');
  const farmAmbientExitBtn = document.getElementById('farm-ambient-exit-btn');

  let isFarmExpanded = false;
  let isTimerPeekVisible = false;
  let ambientIdleTimer = null;
  let isHoveringAmbientHud = false;

  function syncAmbientControls() {
    const display = formatTimerDisplay(remainingSeconds);
    farmPeekTimeEl.textContent = display;

    farmPeekDotEl.classList.toggle('running', sessionState === 'running');
    farmPeekDotEl.classList.toggle('paused', sessionState === 'paused');
    farmPeekPillEl.hidden = !(isFarmExpanded && isTimerPeekVisible);

    if (sessionState === 'running') {
      farmAmbientPlayPauseBtn.textContent = '⏸';
      farmAmbientPlayPauseBtn.title = t('farmAmbientPause');
      farmAmbientPlayPauseBtn.setAttribute('aria-label', t('farmAmbientPause'));
    } else if (sessionState === 'paused') {
      farmAmbientPlayPauseBtn.textContent = '▶';
      farmAmbientPlayPauseBtn.title = t('farmAmbientResume');
      farmAmbientPlayPauseBtn.setAttribute('aria-label', t('farmAmbientResume'));
    } else {
      farmAmbientPlayPauseBtn.textContent = '▶';
      farmAmbientPlayPauseBtn.title = t('farmAmbientPlay');
      farmAmbientPlayPauseBtn.setAttribute('aria-label', t('farmAmbientPlay'));
    }

    farmExpandBtn.title = t('farmExpandTitle');
    farmExpandBtn.setAttribute('aria-label', t('farmExpandTitle'));

    farmAmbientPeekBtn.classList.toggle('active', isTimerPeekVisible);
    farmAmbientPeekBtn.setAttribute('aria-pressed', String(isTimerPeekVisible));
    const peekLabel = isTimerPeekVisible ? t('farmPeekHide') : t('farmPeekShow');
    farmAmbientPeekBtn.title = peekLabel;
    farmAmbientPeekBtn.setAttribute('aria-label', peekLabel);

    const isFs = Boolean(document.fullscreenElement);
    farmAmbientFsBtn.classList.toggle('active', isFs);
    farmAmbientFsBtn.setAttribute('aria-pressed', String(isFs));
    const fsLabel = isFs ? t('farmFullscreenExit') : t('farmFullscreenEnter');
    farmAmbientFsBtn.title = fsLabel;
    farmAmbientFsBtn.setAttribute('aria-label', fsLabel);

    farmAmbientThemeBtn.textContent = root.getAttribute('data-theme') === 'dark' ? '☀️' : '🌙';
    farmAmbientThemeBtn.title = t('themeToggleTitle');
    farmAmbientThemeBtn.setAttribute('aria-label', t('themeToggleTitle'));

    farmAmbientExitBtn.title = t('farmExitTitle');
    farmAmbientExitBtn.setAttribute('aria-label', t('farmExitTitle'));
  }

  function showAmbientHudTemporarily() {
    if (!isFarmExpanded) return;
    farmCardEl.classList.remove('hud-idle');
    clearTimeout(ambientIdleTimer);
    if (!isHoveringAmbientHud) {
      ambientIdleTimer = setTimeout(() => {
        if (isFarmExpanded && !isHoveringAmbientHud) {
          farmCardEl.classList.add('hud-idle');
        }
      }, 3000);
    }
  }

  function enterFarmExpanded() {
    if (isFarmExpanded) return;
    isFarmExpanded = true;
    isTimerPeekVisible = false; // Countdown hidden by default
    farmCardEl.classList.add('is-expanded');
    farmCardEl.classList.remove('hud-idle');
    farmAmbientHudEl.hidden = false;
    document.body.style.overflow = 'hidden';
    if (window.FocusFarm && window.FocusFarm.setExpanded) {
      window.FocusFarm.setExpanded(true);
    }
    syncAmbientControls();
    showAmbientHudTemporarily();
  }

  function exitFarmExpanded() {
    if (!isFarmExpanded) return;
    isFarmExpanded = false;
    isTimerPeekVisible = false;
    clearTimeout(ambientIdleTimer);
    farmCardEl.classList.remove('is-expanded', 'hud-idle');
    farmAmbientHudEl.hidden = true;
    farmPeekPillEl.hidden = true;
    if (azkarSheetBackdrop.hidden) {
      document.body.style.overflow = '';
    }
    if (window.FocusFarm && window.FocusFarm.setExpanded) {
      window.FocusFarm.setExpanded(false);
    }
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    syncAmbientControls();
  }

  function toggleTrueFullscreen() {
    if (!document.fullscreenElement) {
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }

  farmExpandBtn.addEventListener('click', enterFarmExpanded);
  farmAmbientExitBtn.addEventListener('click', exitFarmExpanded);
  farmAmbientFsBtn.addEventListener('click', () => {
    toggleTrueFullscreen();
    showAmbientHudTemporarily();
  });
  farmAmbientPeekBtn.addEventListener('click', () => {
    isTimerPeekVisible = !isTimerPeekVisible;
    syncAmbientControls();
    showAmbientHudTemporarily();
  });
  farmAmbientThemeBtn.addEventListener('click', () => {
    applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    syncAmbientControls();
    showAmbientHudTemporarily();
  });
  farmAmbientPlayPauseBtn.addEventListener('click', () => {
    if (sessionState === 'running') {
      pauseTimer();
    } else {
      startOrResumeTimer();
    }
    showAmbientHudTemporarily();
  });

  farmAmbientHudEl.addEventListener('mouseenter', () => {
    isHoveringAmbientHud = true;
    clearTimeout(ambientIdleTimer);
    farmCardEl.classList.remove('hud-idle');
  });
  farmAmbientHudEl.addEventListener('mouseleave', () => {
    isHoveringAmbientHud = false;
    showAmbientHudTemporarily();
  });

  ['mousemove', 'pointerdown', 'touchstart'].forEach((evt) => {
    farmCardEl.addEventListener(evt, () => {
      if (isFarmExpanded) showAmbientHudTemporarily();
    }, { passive: true });
  });

  document.addEventListener('fullscreenchange', () => {
    syncAmbientControls();
    if (isFarmExpanded) showAmbientHudTemporarily();
  });

  document.addEventListener('keydown', (e) => {
    if (!isFarmExpanded) return;
    const modalOpen = !confirmModalEl.hidden || !azkarSheetBackdrop.hidden;
    if (modalOpen) return;

    const tag = (e.target && e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;

    if (e.key === 'Escape') {
      if (!document.fullscreenElement) {
        e.preventDefault();
        exitFarmExpanded();
      }
    } else if (e.key === 'f' || e.key === 'F') {
      e.preventDefault();
      toggleTrueFullscreen();
      showAmbientHudTemporarily();
    }
  });

  // ==================== Language Switcher (i18n Engine) ====================
  const langToggleBtn = document.getElementById('lang-toggle');

  function applyLanguage(lang) {
    currentLang = lang === 'ar' ? 'ar' : 'en';
    localStorage.setItem(STORAGE_KEYS.lang, currentLang);

    root.setAttribute('lang', currentLang);
    root.setAttribute('dir', currentLang === 'ar' ? 'rtl' : 'ltr');

    langToggleBtn.textContent = t('langSwitchLabel');
    langToggleBtn.title = t('langSwitchTitle');
    langToggleBtn.setAttribute('aria-label', t('langSwitchTitle'));
    themeBtn.title = t('themeToggleTitle');

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (key) el.setAttribute('placeholder', t(key));
    });

    renderMuteButton();
    renderWinterToggle();
    updateAudioUI();
    renderTimer();
    renderAllDayViews();
    renderAzkarQuickStatus();
    if (!azkarSheetBackdrop.hidden) renderAzkarSheet();
    syncAmbientControls();
    if (window.FocusFarm) window.FocusFarm.refreshLabels();
  }

  langToggleBtn.addEventListener('click', () => {
    applyLanguage(currentLang === 'ar' ? 'en' : 'ar');
  });

  // Initial render
  autoArchiveFinishedWeeks();
  document.body.classList.toggle('winter-mode', isWinterMode);
  if (window.WinterSnow) {
    window.WinterSnow.init(isWinterMode);
  }
  if (window.FocusFarm) {
    window.FocusFarm.init({ t, formatDuration: formatTotalDuration, formatDays: formatStreakDays });
  }
  applyLanguage(currentLang);
  detectLocalBismillah();
})();
