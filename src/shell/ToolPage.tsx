import { SlidingMark } from './SlidingMark';
// ToolPage.tsx — one clean, linkable page per tool: #/tool/:id.
// The rendering logic mirrors src/Workshop.tsx (fields, special components,
// output blocks) so behavior matches the tested workshop; blocks marked
// SYNC-WITH-WORKSHOP must be re-checked against Workshop.tsx whenever main
// advances (see scripts/sync-tool-meta.mjs for the data side).
// Adds what the workshop lacks: a per-tool URL, autosaved on-device drafts,
// favorites, and a back path into the library.
import React from 'react';
import { DiaryGate, DiaryLock } from './plus/Diary';
import { mediaConfigs } from './plus/mediaConfigs';
import { reminderIds } from './plus/schedules.mjs';
import { extendedLimits } from './plus/notices';
const CalendarTools=React.lazy(()=>import('./plus/CalendarTools'));
const Family=React.lazy(()=>import('./plus/Family'));
const PlayBox=React.lazy(()=>import('./plus/PlayBox'));
const KidGuides=React.lazy(()=>import('./plus/KidGuides'));
const Storybook=React.lazy(()=>import('./plus/Storybook'));
const Practical=React.lazy(()=>import('./plus/Practical'));
const Kitchen=React.lazy(()=>import('./plus/Kitchen'));
const Learning=React.lazy(()=>import('./plus/Learning'));
const Catalogs=React.lazy(()=>import('./plus/Catalogs'));
const FamilyShelf=React.lazy(()=>import('./plus/FamilyShelf'));
const HomeCare=React.lazy(()=>import('./plus/HomeCare'));
const UtilityDesk=React.lazy(()=>import('./plus/UtilityDesk'));
const FoodGuide=React.lazy(()=>import('./plus/FoodGuide'));
const Movement=React.lazy(()=>import('./plus/Movement'));
const FamilyReading=React.lazy(()=>import('./plus/FamilyReading'));
const Paperwork=React.lazy(()=>import('./plus/Paperwork'));
const HomeTrips=React.lazy(()=>import('./plus/HomeTrips'));
const MarketYear=React.lazy(()=>import('./plus/MarketYear'));
const FamilyBudget=React.lazy(()=>import('./plus/FamilyBudget'));
const Wholesale=React.lazy(()=>import('./plus/Wholesale'));
const Specialists=React.lazy(()=>import('./plus/Specialists'));
const PriceDesk=React.lazy(()=>import('./plus/PriceDesk'));
const Readings=React.lazy(()=>import('./plus/Readings'));
const OfficialGuides=React.lazy(()=>import('./plus/OfficialGuides'));
const Samples=React.lazy(()=>import('./plus/Samples'));
const HealthShelf=React.lazy(()=>import('./plus/HealthShelf'));
const Checkup=React.lazy(()=>import('./plus/Checkup'));
const EarlyYears=React.lazy(()=>import('./plus/EarlyYears'));
const CareReview=React.lazy(()=>import('./plus/CareReview'));
const WeddingAlbum=React.lazy(()=>import('./plus/WeddingAlbum'));
const TripShare=React.lazy(()=>import('./plus/TripShare'));
const FamilyRoom=React.lazy(()=>import('./plus/FamilyRoom'));
const Nearby=React.lazy(()=>import('./plus/Nearby'));
const Illustrations=React.lazy(()=>import('./plus/Illustrations'));
const Garden=React.lazy(()=>import('./plus/Garden'));
const Exchange=React.lazy(()=>import('./plus/Exchange'));
const Expenses=React.lazy(()=>import('./plus/Expenses'));
const Daily=React.lazy(()=>import('./plus/Daily'));
const Paper=React.lazy(()=>import('./plus/Paper'));
const Plans=React.lazy(()=>import('./plus/Plans'));
const Household=React.lazy(()=>import('./plus/Household'));
const RecipeImport=React.lazy(()=>import('./plus/RecipeImport'));
const Activities=React.lazy(()=>import('./plus/Activities'));
const Reminders=React.lazy(()=>import('./plus/Reminders'));
const MediaPanel = React.lazy(()=>import('./plus/MediaPanel'));
import { definitions, run, renewalCalendar, drawSavingsOrder } from '../tool-engine.mjs';
import { FileButton, TextField, CopyButton, Paragraph, Callout } from '../ui';
import { SensitiveNotice, IntegrationPanel } from '../IntegrationPanel';
import { noticeFor } from '../sensitive.mjs';
import { cats } from '../data';
import { buildCategoryIndex } from '../integration.mjs';
import { LocalSave } from './LocalSave';
import { RowsField, isRowsField } from './RowsField';
import { MiniSaasPanel } from '../MiniSaasPanel';
import { JournalNotebook } from '../JournalNotebook';
import { ListTemplates } from '../ListTemplates';
import { RoomChecklist } from '../RoomChecklist';
import { ClothingPalette } from '../ClothingPalette';
import { AchievementTimeline } from '../AchievementTimeline';
import { ActivityDraw } from '../ActivityDraw';
import { CushionPattern } from '../CushionPattern';
import { ProductPhoto } from '../ProductPhoto';
import { CraftGallery } from '../CraftGallery';
import { RepairPhotos } from '../RepairPhotos';
import { SPECIAL_HEADS } from './special-heads';
import { noticeFor as specialNotice } from '../sensitive.mjs';
import { buildCategoryIndex as specialIdx } from '../integration.mjs';
import { cats as specialCats } from '../data';
import { DhikrCounter } from '../DhikrCounter';
import { DesignNotebook } from '../DesignNotebook';
import { PhotoWardrobe } from '../PhotoWardrobe';
import { RoomTimer } from '../RoomTimer';
import { FlashCards } from '../FlashCards';
import { Worksheet } from '../Worksheet';
import { FamilyQuiz } from '../FamilyQuiz';
import { ArticleArchive } from '../ArticleArchive';
import { WeeklyShopping } from '../WeeklyShopping';
import { HomeworkBoard } from '../HomeworkBoard';
import { HabitTracker } from '../HabitTracker';
import { DailyStart } from './DailyStart';
import { MealPlanner } from '../MealPlanner';
import { SavingsVisuals } from '../SavingsVisuals';
import { Shell } from './chrome';
import { SebIcon, SegmentEmblem } from './Icons';
import { LIMITS, LTR_IDS } from './tool-meta';
import { isHiddenForLaunch, toolById } from './registry';
import { ThirtyDays } from './tools/ThirtyDays';
import { DatedSteps } from './tools/DatedSteps';
import { YesNoLog } from './tools/YesNoLog';
import { ActivityLog } from './tools/ActivityLog';
import { CompareMonths, BaselineBudget } from './tools/MonthTools';
import { EnvelopeBoard } from './tools/EnvelopeBoard';
import { DailyAllowance } from './tools/DailyAllowance';

const RecurringList = React.lazy(() => import('./tools/RecurringList').then(m => ({ default: m.RecurringList })));
const ScalarForm = React.lazy(() => import('./tools/ScalarForm').then(m => ({ default: m.ScalarForm })));
import { themesFor, useTheme } from './themes';
import { clearDraft, getDraft, isFavorite, pushRecent, saveDraft, toggleFavorite } from './store';
import { plainArabic } from './plain-arabic';
import { activatePreview, canPreviewDemo, hasToolAccess, isGuidanceOpenTool, planLabel, requiredPackFor, useEntitlement, visibleFreeCount, visibleToolCount } from './commercial';

const CAT_INDEX = buildCategoryIndex(cats);

// SYNC-WITH-WORKSHOP: special components replacing the generic fields.
const MAIN_SPECIALS: Record<number, React.ComponentType<{ values: any; drawOutput?: string[]; onChange: (v: any) => void; theme?: string }>> = {
  122: DailyAllowance,
  541: (p) => <ActivityLog id={541} {...p} />,
  542: (p) => <ActivityLog id={542} {...p} />,
  830: ThirtyDays,
  414: (p) => <RecurringList id={414} {...p} />,
  470: (p) => <RecurringList id={470} {...p} />,
  477: (p) => <RecurringList id={477} {...p} />,
  966: (p) => <RecurringList id={966} {...p} />,
  961: (p) => <RecurringList id={961} {...p} />,
  762: (p) => <RecurringList id={762} {...p} />,
  780: (p) => <RecurringList id={780} {...p} />,
  979: (p) => <RecurringList id={979} {...p} />,
  968: (p) => <RecurringList id={968} {...p} />,
  991: (p) => <RecurringList id={991} {...p} />,
  496: (p) => <RecurringList id={496} {...p} />,
  675: (p) => <RecurringList id={675} {...p} />,
  585: (p) => <RecurringList id={585} {...p} />,
  898: (p) => <RecurringList id={898} {...p} />,
  921: (p) => <RecurringList id={921} {...p} />,
  694: (p) => <RecurringList id={694} {...p} />,
  192: (p) => <RecurringList id={192} {...p} />,
  964: (p) => <RecurringList id={964} {...p} />,
  905: (p) => <RecurringList id={905} {...p} />,
  461: (p) => <RecurringList id={461} {...p} />,
  764: (p) => <RecurringList id={764} {...p} />,
  409: (p) => <RecurringList id={409} {...p} />,
  482: (p) => <RecurringList id={482} {...p} />,
  1015: (p) => <RecurringList id={1015} {...p} />,
  1019: (p) => <RecurringList id={1019} {...p} />,
  503: (p) => <RecurringList id={503} {...p} />,
  939: (p) => <RecurringList id={939} {...p} />,
  446: (p) => <RecurringList id={446} {...p} />,
  932: (p) => <RecurringList id={932} {...p} />,
  925: (p) => <RecurringList id={925} {...p} />,
  478: (p) => <RecurringList id={478} {...p} />,
  990: (p) => <RecurringList id={990} {...p} />,
  934: (p) => <RecurringList id={934} {...p} />,
  977: (p) => <RecurringList id={977} {...p} />,
  997: (p) => <RecurringList id={997} {...p} />,
  676: (p) => <RecurringList id={676} {...p} />,
  449: (p) => <RecurringList id={449} {...p} />,
  896: (p) => <RecurringList id={896} {...p} />,
  890: (p) => <RecurringList id={890} {...p} />,
  933: (p) => <RecurringList id={933} {...p} />,
  986: (p) => <RecurringList id={986} {...p} />,
  885: (p) => <RecurringList id={885} {...p} />,
  586: (p) => <RecurringList id={586} {...p} />,
  592: (p) => <RecurringList id={592} {...p} />,
  465: (p) => <RecurringList id={465} {...p} />,
  596: (p) => <RecurringList id={596} {...p} />,
  581: (p) => <RecurringList id={581} {...p} />,
  480: (p) => <RecurringList id={480} {...p} />,
  539: (p) => <RecurringList id={539} {...p} />,
  528: (p) => <RecurringList id={528} {...p} />,
  526: (p) => <RecurringList id={526} {...p} />,
  678: (p) => <RecurringList id={678} {...p} />,
  457: (p) => <RecurringList id={457} {...p} />,
  595: (p) => <RecurringList id={595} {...p} />,
  610: (p) => <RecurringList id={610} {...p} />,
  635: (p) => <RecurringList id={635} {...p} />,
  565: (p) => <RecurringList id={565} {...p} />,
  578: (p) => <RecurringList id={578} {...p} />,
  664: (p) => <RecurringList id={664} {...p} />,
  569: (p) => <RecurringList id={569} {...p} />,
  563: (p) => <RecurringList id={563} {...p} />,
  556: (p) => <RecurringList id={556} {...p} />,
  549: (p) => <RecurringList id={549} {...p} />,
  821: (p) => <RecurringList id={821} {...p} />,
  545: (p) => <RecurringList id={545} {...p} />,
  580: (p) => <RecurringList id={580} {...p} />,
  551: (p) => <RecurringList id={551} {...p} />,
  531: (p) => <RecurringList id={531} {...p} />,
  518: (p) => <RecurringList id={518} {...p} />,
  530: (p) => <RecurringList id={530} {...p} />,
  589: (p) => <RecurringList id={589} {...p} />,
  474: (p) => <RecurringList id={474} {...p} />,
  479: (p) => <RecurringList id={479} {...p} />,
  239: (p) => <RecurringList id={239} {...p} />,
  222: (p) => <RecurringList id={222} {...p} />,
  176: (p) => <RecurringList id={176} {...p} />,
  731: (p) => <RecurringList id={731} {...p} />,
  161: (p) => <RecurringList id={161} {...p} />,
  232: (p) => <RecurringList id={232} {...p} />,
  913: (p) => <RecurringList id={913} {...p} />,
  993: (p) => <RecurringList id={993} {...p} />,
  899: (p) => <RecurringList id={899} {...p} />,
  962: (p) => <RecurringList id={962} {...p} />,
  972: (p) => <RecurringList id={972} {...p} />,
  385: (p) => <RecurringList id={385} {...p} />,
  307: (p) => <RecurringList id={307} {...p} />,
  452: (p) => <RecurringList id={452} {...p} />,
  472: (p) => <RecurringList id={472} {...p} />,
  619: (p) => <RecurringList id={619} {...p} />,
  636: (p) => <RecurringList id={636} {...p} />,
  729: (p) => <RecurringList id={729} {...p} />,
  430: (p) => <RecurringList id={430} {...p} />,
  674: (p) => <RecurringList id={674} {...p} />,
  424: (p) => <RecurringList id={424} {...p} />,
  527: (p) => <RecurringList id={527} {...p} />,
  165: (p) => <RecurringList id={165} {...p} />,
  166: (p) => <RecurringList id={166} {...p} />,
  168: (p) => <RecurringList id={168} {...p} />,
  183: (p) => <RecurringList id={183} {...p} />,
  163: (p) => <RecurringList id={163} {...p} />,
  188: (p) => <RecurringList id={188} {...p} />,
  177: (p) => <RecurringList id={177} {...p} />,
  184: (p) => <RecurringList id={184} {...p} />,
  978: (p) => <RecurringList id={978} {...p} />,
  378: (p) => <RecurringList id={378} {...p} />,
  886: (p) => <RecurringList id={886} {...p} />,
  888: (p) => <RecurringList id={888} {...p} />,
  893: (p) => <RecurringList id={893} {...p} />,
  211: (p) => <RecurringList id={211} {...p} />,
  175: (p) => <RecurringList id={175} {...p} />,
  170: (p) => <RecurringList id={170} {...p} />,
  848: (p) => <RecurringList id={848} {...p} />,
  844: (p) => <RecurringList id={844} {...p} />,
  920: (p) => <RecurringList id={920} {...p} />,
  942: (p) => <RecurringList id={942} {...p} />,
  982: (p) => <RecurringList id={982} {...p} />,
  992: (p) => <RecurringList id={992} {...p} />,
  867: (p) => <RecurringList id={867} {...p} />,
  687: (p) => <RecurringList id={687} {...p} />,
  735: (p) => <RecurringList id={735} {...p} />,
  950: (p) => <RecurringList id={950} {...p} />,
  120: (p) => <RecurringList id={120} {...p} />,
  926: (p) => <RecurringList id={926} {...p} />,
  937: (p) => <RecurringList id={937} {...p} />,
  682: (p) => <RecurringList id={682} {...p} />,
  871: (p) => <RecurringList id={871} {...p} />,
  435: (p) => <RecurringList id={435} {...p} />,
  454: (p) => <RecurringList id={454} {...p} />,
  453: (p) => <RecurringList id={453} {...p} />,
  182: (p) => <RecurringList id={182} {...p} />,
  471: (p) => <RecurringList id={471} {...p} />,
  940: (p) => <RecurringList id={940} {...p} />,
  190: (p) => <RecurringList id={190} {...p} />,
  197: (p) => <RecurringList id={197} {...p} />,
  444: (p) => <RecurringList id={444} {...p} />,
  441: (p) => <RecurringList id={441} {...p} />,
  464: (p) => <RecurringList id={464} {...p} />,
  476: (p) => <RecurringList id={476} {...p} />,
  665: (p) => <RecurringList id={665} {...p} />,
  373: (p) => <RecurringList id={373} {...p} />,
  350: (p) => <RecurringList id={350} {...p} />,
  42: (p) => <RecurringList id={42} {...p} />,
  68: (p) => <RecurringList id={68} {...p} />,
  346: (p) => <RecurringList id={346} {...p} />,
  639: (p) => <RecurringList id={639} {...p} />,
  136: (p) => <RecurringList id={136} {...p} />,
  628: (p) => <RecurringList id={628} {...p} />,
  396: (p) => <RecurringList id={396} {...p} />,
  112: (p) => <RecurringList id={112} {...p} />,
  370: (p) => <RecurringList id={370} {...p} />,
  365: (p) => <RecurringList id={365} {...p} />,
  16: (p) => <RecurringList id={16} {...p} />,
  256: (p) => <RecurringList id={256} {...p} />,
  273: (p) => <RecurringList id={273} {...p} />,
  9: (p) => <RecurringList id={9} {...p} />,
  27: (p) => <RecurringList id={27} {...p} />,
  40: (p) => <RecurringList id={40} {...p} />,
  60: (p) => <RecurringList id={60} {...p} />,
  81: (p) => <RecurringList id={81} {...p} />,
  127: (p) => <RecurringList id={127} {...p} />,
  135: (p) => <RecurringList id={135} {...p} />,
  104: (p) => <RecurringList id={104} {...p} />,
  119: (p) => <RecurringList id={119} {...p} />,
  125: (p) => <RecurringList id={125} {...p} />,
  140: (p) => <RecurringList id={140} {...p} />,
  148: (p) => <RecurringList id={148} {...p} />,
  152: (p) => <RecurringList id={152} {...p} />,
  235: (p) => <RecurringList id={235} {...p} />,
  277: (p) => <RecurringList id={277} {...p} />,
  279: (p) => <RecurringList id={279} {...p} />,
  217: (p) => <RecurringList id={217} {...p} />,
  20: (p) => <RecurringList id={20} {...p} />,
  4: (p) => <RecurringList id={4} {...p} />,
  26: (p) => <RecurringList id={26} {...p} />,
  243: (p) => <RecurringList id={243} {...p} />,
  252: (p) => <RecurringList id={252} {...p} />,
  255: (p) => <RecurringList id={255} {...p} />,
  330: (p) => <RecurringList id={330} {...p} />,
  337: (p) => <RecurringList id={337} {...p} />,
  15: (p) => <RecurringList id={15} {...p} />,
  744: (p) => <RecurringList id={744} {...p} />,
  45: (p) => <RecurringList id={45} {...p} />,
  213: (p) => <RecurringList id={213} {...p} />,
  216: (p) => <RecurringList id={216} {...p} />,
  325: (p) => <RecurringList id={325} {...p} />,
  333: (p) => <RecurringList id={333} {...p} />,
  353: (p) => <RecurringList id={353} {...p} />,
  419: (p) => <RecurringList id={419} {...p} />,
  422: (p) => <RecurringList id={422} {...p} />,
  186: (p) => <RecurringList id={186} {...p} />,
  124: (p) => <RecurringList id={124} {...p} />,
  133: (p) => <RecurringList id={133} {...p} />,
  205: (p) => <RecurringList id={205} {...p} />,
  352: (p) => <RecurringList id={352} {...p} />,
  459: (p) => <RecurringList id={459} {...p} />,
  200: (p) => <RecurringList id={200} {...p} />,
  35: (p) => <RecurringList id={35} {...p} />,
  75: (p) => <RecurringList id={75} {...p} />,
  38: (p) => <RecurringList id={38} {...p} />,
  187: (p) => <RecurringList id={187} {...p} />,
  115: (p) => <RecurringList id={115} {...p} />,
  315: (p) => <RecurringList id={315} {...p} />,
  57: (p) => <RecurringList id={57} {...p} />,
  207: (p) => <RecurringList id={207} {...p} />,
  404: (p) => <RecurringList id={404} {...p} />,
  754: (p) => <RecurringList id={754} {...p} />,
  105: (p) => <RecurringList id={105} {...p} />,
  134: (p) => <RecurringList id={134} {...p} />,
  98: (p) => <RecurringList id={98} {...p} />,
  89: (p) => <RecurringList id={89} {...p} />,
  313: (p) => <RecurringList id={313} {...p} />,
  397: (p) => <RecurringList id={397} {...p} />,
  348: (p) => <RecurringList id={348} {...p} />,
  294: (p) => <RecurringList id={294} {...p} />,
  301: (p) => <RecurringList id={301} {...p} />,
  345: (p) => <RecurringList id={345} {...p} />,
  418: (p) => <RecurringList id={418} {...p} />,
  282: (p) => <RecurringList id={282} {...p} />,
  295: (p) => <RecurringList id={295} {...p} />,
  275: (p) => <RecurringList id={275} {...p} />,
  440: (p) => <RecurringList id={440} {...p} />,
  638: (p) => <RecurringList id={638} {...p} />,
  981: (p) => <RecurringList id={981} {...p} />,
  988: (p) => <RecurringList id={988} {...p} />,
  673: (p) => <RecurringList id={673} {...p} />,
  958: (p) => <RecurringList id={958} {...p} />,
  349: (p) => <RecurringList id={349} {...p} />,
  169: (p) => <RecurringList id={169} {...p} />,
  266: (p) => <RecurringList id={266} {...p} />,
  244: (p) => <RecurringList id={244} {...p} />,
  554: (p) => <RecurringList id={554} {...p} />,
  847: (p) => <RecurringList id={847} {...p} />,
  842: (p) => <RecurringList id={842} {...p} />,
  853: (p) => <RecurringList id={853} {...p} />,
  827: (p) => <RecurringList id={827} {...p} />,
  857: (p) => <RecurringList id={857} {...p} />,
  536: (p) => <RecurringList id={536} {...p} />,
  794: (p) => <RecurringList id={794} {...p} />,
  969: (p) => <RecurringList id={969} {...p} />,
  973: (p) => <RecurringList id={973} {...p} />,
  936: (p) => <RecurringList id={936} {...p} />,
  637: (p) => <RecurringList id={637} {...p} />,
  523: (p) => <RecurringList id={523} {...p} />,
  506: (p) => <RecurringList id={506} {...p} />,
  807: (p) => <RecurringList id={807} {...p} />,
  535: (p) => <RecurringList id={535} {...p} />,
  576: (p) => <RecurringList id={576} {...p} />,
  540: (p) => <RecurringList id={540} {...p} />,
  785: (p) => <RecurringList id={785} {...p} />,
  521: (p) => <RecurringList id={521} {...p} />,
  498: (p) => <RecurringList id={498} {...p} />,
  481: (p) => <RecurringList id={481} {...p} />,
  363: (p) => <RecurringList id={363} {...p} />,
  368: (p) => <RecurringList id={368} {...p} />,
  96: (p) => <RecurringList id={96} {...p} />,
  58: (p) => <RecurringList id={58} {...p} />,
  28: (p) => <RecurringList id={28} {...p} />,
  334: (p) => <RecurringList id={334} {...p} />,
  43: (p) => <RecurringList id={43} {...p} />,
  649: (p) => <RecurringList id={649} {...p} />,
  123: (p) => <RecurringList id={123} {...p} />,
  495: (p) => <RecurringList id={495} {...p} />,
  158: (p) => <RecurringList id={158} {...p} />,
  159: (p) => <RecurringList id={159} {...p} />,
  994: (p) => <RecurringList id={994} {...p} />,
  93: (p) => <RecurringList id={93} {...p} />,
  458: (p) => <RecurringList id={458} {...p} />,
  642: (p) => <RecurringList id={642} {...p} />,
  151: (p) => <RecurringList id={151} {...p} />,
  10: (p) => <RecurringList id={10} {...p} />,
  37: (p) => <RecurringList id={37} {...p} />,
  70: (p) => <RecurringList id={70} {...p} />,
  856: (p) => <RecurringList id={856} {...p} />,
  242: (p) => <RecurringList id={242} {...p} />,
  814: (p) => <RecurringList id={814} {...p} />,
  304: (p) => <RecurringList id={304} {...p} />,
  1020: (p) => <RecurringList id={1020} {...p} />,
  84: (p) => <RecurringList id={84} {...p} />,
  62: (p) => <RecurringList id={62} {...p} />,
  52: (p) => <RecurringList id={52} {...p} />,
  36: (p) => <RecurringList id={36} {...p} />,
  18: (p) => <RecurringList id={18} {...p} />,
  11: (p) => <RecurringList id={11} {...p} />,
  51: (p) => <RecurringList id={51} {...p} />,
  33: (p) => <RecurringList id={33} {...p} />,
  3: (p) => <RecurringList id={3} {...p} />,
  22: (p) => <RecurringList id={22} {...p} />,
  34: (p) => <RecurringList id={34} {...p} />,
  229: (p) => <RecurringList id={229} {...p} />,
  138: (p) => <RecurringList id={138} {...p} />,
  846: (p) => <RecurringList id={846} {...p} />,
  305: (p) => <RecurringList id={305} {...p} />,
  12: (p) => <RecurringList id={12} {...p} />,
  249: (p) => <RecurringList id={249} {...p} />,
  290: (p) => <RecurringList id={290} {...p} />,
  624: (p) => <RecurringList id={624} {...p} />,
  356: (p) => <RecurringList id={356} {...p} />,
  8: (p) => <RecurringList id={8} {...p} />,
  2: (p) => <RecurringList id={2} {...p} />,
  32: (p) => <RecurringList id={32} {...p} />,
  79: (p) => <RecurringList id={79} {...p} />,
  882: (p) => <RecurringList id={882} {...p} />,
  99: (p) => <RecurringList id={99} {...p} />,
  756: (p) => <RecurringList id={756} {...p} />,
  741: (p) => <RecurringList id={741} {...p} />,
  908: (p) => <RecurringList id={908} {...p} />,
  883: (p) => <RecurringList id={883} {...p} />,
  386: (p) => <RecurringList id={386} {...p} />,
  736: (p) => <RecurringList id={736} {...p} />,
  692: (p) => <RecurringList id={692} {...p} />,
  661: (p) => <RecurringList id={661} {...p} />,
  196: (p) => <RecurringList id={196} {...p} />,
  420: (p) => <RecurringList id={420} {...p} />,
  369: (p) => <RecurringList id={369} {...p} />,
  354: (p) => <RecurringList id={354} {...p} />,
  691: (p) => <RecurringList id={691} {...p} />,
  696: (p) => <RecurringList id={696} {...p} />,
  699: (p) => <RecurringList id={699} {...p} />,
  751: (p) => <RecurringList id={751} {...p} />,
  758: (p) => <RecurringList id={758} {...p} />,
  822: (p) => <RecurringList id={822} {...p} />,
  778: (p) => <RecurringList id={778} {...p} />,
  720: (p) => <RecurringList id={720} {...p} />,
  657: (p) => <RecurringList id={657} {...p} />,
  836: (p) => <RecurringList id={836} {...p} />,
  989: (p) => <RecurringList id={989} {...p} />,
  702: (p) => <RecurringList id={702} {...p} />,
  427: (p) => <RecurringList id={427} {...p} />,
  843: (p) => <RecurringList id={843} {...p} />,
  162: (p) => <RecurringList id={162} {...p} />,
  31: (p) => <RecurringList id={31} {...p} />,
  263: (p) => <RecurringList id={263} {...p} />,
  247: (p) => <RecurringList id={247} {...p} />,
  690: (p) => <RecurringList id={690} {...p} />,
  757: (p) => <RecurringList id={757} {...p} />,
  743: (p) => <RecurringList id={743} {...p} />,
  697: (p) => <RecurringList id={697} {...p} />,
  41: (p) => <RecurringList id={41} {...p} />,
  46: (p) => <RecurringList id={46} {...p} />,
  29: (p) => <RecurringList id={29} {...p} />,
  17: (p) => <RecurringList id={17} {...p} />,
  13: (p) => <RecurringList id={13} {...p} />,
  971: (p) => <RecurringList id={971} {...p} />,
  976: (p) => <RecurringList id={976} {...p} />,
  944: (p) => <RecurringList id={944} {...p} />,
  946: (p) => <RecurringList id={946} {...p} />,
  948: (p) => <RecurringList id={948} {...p} />,
  963: (p) => <RecurringList id={963} {...p} />,
  865: (p) => <RecurringList id={865} {...p} />,
  866: (p) => <RecurringList id={866} {...p} />,
  868: (p) => <RecurringList id={868} {...p} />,
  873: (p) => <RecurringList id={873} {...p} />,
  875: (p) => <RecurringList id={875} {...p} />,
  855: (p) => <RecurringList id={855} {...p} />,
  858: (p) => <RecurringList id={858} {...p} />,
  861: (p) => <RecurringList id={861} {...p} />,
  863: (p) => <RecurringList id={863} {...p} />,
  864: (p) => <RecurringList id={864} {...p} />,
  832: (p) => <RecurringList id={832} {...p} />,
  838: (p) => <RecurringList id={838} {...p} />,
  849: (p) => <RecurringList id={849} {...p} />,
  823: (p) => <RecurringList id={823} {...p} />,
  825: (p) => <RecurringList id={825} {...p} />,
  402: (p) => <RecurringList id={402} {...p} />,
  587: (p) => <RecurringList id={587} {...p} />,
  317: (p) => <RecurringList id={317} {...p} />,
  49: (p) => <RecurringList id={49} {...p} />,
  231: (p) => <RecurringList id={231} {...p} />,
  72: (p) => <RecurringList id={72} {...p} />,
  219: (p) => <RecurringList id={219} {...p} />,
  214: (p) => <RecurringList id={214} {...p} />,
  76: (p) => <RecurringList id={76} {...p} />,
  625: (p) => <RecurringList id={625} {...p} />,
  613: (p) => <RecurringList id={613} {...p} />,
  616: (p) => <RecurringList id={616} {...p} />,
  54: (p) => <RecurringList id={54} {...p} />,
  344: (p) => <RecurringList id={344} {...p} />,
  854: (p) => <RecurringList id={854} {...p} />,
  399: (p) => <RecurringList id={399} {...p} />,
  870: (p) => <RecurringList id={870} {...p} />,
  431: (p) => <RecurringList id={431} {...p} />,
  339: (p) => <RecurringList id={339} {...p} />,
  95: (p) => <RecurringList id={95} {...p} />,
  78: (p) => <RecurringList id={78} {...p} />,
  63: (p) => <RecurringList id={63} {...p} />,
  439: (p) => <RecurringList id={439} {...p} />,
  209: (p) => <RecurringList id={209} {...p} />,
  83: (p) => <RecurringList id={83} {...p} />,
  693: (p) => <RecurringList id={693} {...p} />,
  695: (p) => <RecurringList id={695} {...p} />,
  732: (p) => <RecurringList id={732} {...p} />,
  598: (p) => <RecurringList id={598} {...p} />,
  632: (p) => <RecurringList id={632} {...p} />,
  357: (p) => <RecurringList id={357} {...p} />,
  376: (p) => <RecurringList id={376} {...p} />,
  74: (p) => <RecurringList id={74} {...p} />,
  201: (p) => <RecurringList id={201} {...p} />,
  611: (p) => <RecurringList id={611} {...p} />,
  980: (p) => <RecurringList id={980} {...p} />,
  584: (p) => <RecurringList id={584} {...p} />,
  588: (p) => <RecurringList id={588} {...p} />,
  206: (p) => <RecurringList id={206} {...p} />,
  71: (p) => <RecurringList id={71} {...p} />,
  55: (p) => <RecurringList id={55} {...p} />,
  53: (p) => <RecurringList id={53} {...p} />,
  318: (p) => <RecurringList id={318} {...p} />,
  601: (p) => <RecurringList id={601} {...p} />,
  603: (p) => <RecurringList id={603} {...p} />,
  862: (p) => <RecurringList id={862} {...p} />,
  839: (p) => <RecurringList id={839} {...p} />,
  840: (p) => <RecurringList id={840} {...p} />,
  700: (p) => <RecurringList id={700} {...p} />,
  383: (p) => <RecurringList id={383} {...p} />,
  21: (p) => <RecurringList id={21} {...p} />,
  223: (p) => <RecurringList id={223} {...p} />,
  234: (p) => <RecurringList id={234} {...p} />,
  715: (p) => <RecurringList id={715} {...p} />,
  634: (p) => <RecurringList id={634} {...p} />,
  309: (p) => <RecurringList id={309} {...p} />,
  701: (p) => <RecurringList id={701} {...p} />,
  327: (p) => <RecurringList id={327} {...p} />,
  685: (p) => <RecurringList id={685} {...p} />,
  712: (p) => <RecurringList id={712} {...p} />,
  77: (p) => <RecurringList id={77} {...p} />,
  633: (p) => <RecurringList id={633} {...p} />,
  987: (p) => <RecurringList id={987} {...p} />,
  959: (p) => <RecurringList id={959} {...p} />,
  985: (p) => <RecurringList id={985} {...p} />,
  996: (p) => <RecurringList id={996} {...p} />,
  56: (p) => <RecurringList id={56} {...p} />,
  59: (p) => <RecurringList id={59} {...p} />,
  65: (p) => <RecurringList id={65} {...p} />,
  227: (p) => <RecurringList id={227} {...p} />,
  220: (p) => <RecurringList id={220} {...p} />,
  322: (p) => <RecurringList id={322} {...p} />,
  583: (p) => <RecurringList id={583} {...p} />,
  82: (p) => <RecurringList id={82} {...p} />,
  86: (p) => <RecurringList id={86} {...p} />,
  91: (p) => <RecurringList id={91} {...p} />,
  73: (p) => <RecurringList id={73} {...p} />,
  19: (p) => <RecurringList id={19} {...p} />,
  23: (p) => <RecurringList id={23} {...p} />,
  66: (p) => <RecurringList id={66} {...p} />,
  69: (p) => <RecurringList id={69} {...p} />,
  90: (p) => <RecurringList id={90} {...p} />,
  212: (p) => <RecurringList id={212} {...p} />,
  233: (p) => <RecurringList id={233} {...p} />,
  320: (p) => <RecurringList id={320} {...p} />,
  332: (p) => <RecurringList id={332} {...p} />,
  340: (p) => <RecurringList id={340} {...p} />,
  341: (p) => <RecurringList id={341} {...p} />,
  343: (p) => <RecurringList id={343} {...p} />,
  355: (p) => <RecurringList id={355} {...p} />,
  358: (p) => <RecurringList id={358} {...p} />,
  382: (p) => <RecurringList id={382} {...p} />,
  384: (p) => <RecurringList id={384} {...p} />,
  391: (p) => <RecurringList id={391} {...p} />,
  392: (p) => <RecurringList id={392} {...p} />,
  421: (p) => <RecurringList id={421} {...p} />,
  423: (p) => <RecurringList id={423} {...p} />,
  609: (p) => <RecurringList id={609} {...p} />,
  686: (p) => <RecurringList id={686} {...p} />,
  739: (p) => <RecurringList id={739} {...p} />,
  897: (p) => <RecurringList id={897} {...p} />,
  998: (p) => <RecurringList id={998} {...p} />,
  724: (p) => <RecurringList id={724} {...p} />,
  860: (p) => <RecurringList id={860} {...p} />,
  872: (p) => <RecurringList id={872} {...p} />,
  302: (p) => <RecurringList id={302} {...p} />,
  347: (p) => <RecurringList id={347} {...p} />,
  14: (p) => <RecurringList id={14} {...p} />,
  48: (p) => <RecurringList id={48} {...p} />,
  64: (p) => <RecurringList id={64} {...p} />,
  80: (p) => <RecurringList id={80} {...p} />,
  100: (p) => <RecurringList id={100} {...p} />,
  97: (p) => <RecurringList id={97} {...p} />,
  203: (p) => <RecurringList id={203} {...p} />,
  204: (p) => <RecurringList id={204} {...p} />,
  221: (p) => <RecurringList id={221} {...p} />,
  230: (p) => <RecurringList id={230} {...p} />,
  5: (p) => <RecurringList id={5} {...p} />,
  6: (p) => <RecurringList id={6} {...p} />,
  25: (p) => <RecurringList id={25} {...p} />,
  39: (p) => <RecurringList id={39} {...p} />,
  67: (p) => <RecurringList id={67} {...p} />,
  308: (p) => <RecurringList id={308} {...p} />,
  321: (p) => <RecurringList id={321} {...p} />,
  323: (p) => <RecurringList id={323} {...p} />,
  324: (p) => <RecurringList id={324} {...p} />,
  328: (p) => <RecurringList id={328} {...p} />,
  335: (p) => <RecurringList id={335} {...p} />,
  336: (p) => <RecurringList id={336} {...p} />,
  342: (p) => <RecurringList id={342} {...p} />,
  359: (p) => <RecurringList id={359} {...p} />,
  237: (p) => <RecurringList id={237} {...p} />,
  413: (p) => <RecurringList id={413} {...p} />,
  627: (p) => <RecurringList id={627} {...p} />,
  831: (p) => <RecurringList id={831} {...p} />,
  945: (p) => <RecurringList id={945} {...p} />,
  225: (p) => <RecurringList id={225} {...p} />,
  312: (p) => <RecurringList id={312} {...p} />,
  362: (p) => <RecurringList id={362} {...p} />,
  371: (p) => <RecurringList id={371} {...p} />,
  372: (p) => <RecurringList id={372} {...p} />,
  388: (p) => <RecurringList id={388} {...p} />,
  390: (p) => <RecurringList id={390} {...p} />,
  398: (p) => <RecurringList id={398} {...p} />,
  400: (p) => <RecurringList id={400} {...p} />,
  401: (p) => <RecurringList id={401} {...p} />,
  406: (p) => <RecurringList id={406} {...p} />,
  410: (p) => <RecurringList id={410} {...p} />,
  426: (p) => <RecurringList id={426} {...p} />,
  428: (p) => <RecurringList id={428} {...p} />,
  429: (p) => <RecurringList id={429} {...p} />,
  594: (p) => <RecurringList id={594} {...p} />,
  599: (p) => <RecurringList id={599} {...p} />,
  605: (p) => <RecurringList id={605} {...p} />,
  608: (p) => <RecurringList id={608} {...p} />,
  614: (p) => <RecurringList id={614} {...p} />,
  615: (p) => <RecurringList id={615} {...p} />,
  618: (p) => <RecurringList id={618} {...p} />,
  620: (p) => <RecurringList id={620} {...p} />,
  621: (p) => <RecurringList id={621} {...p} />,
  622: (p) => <RecurringList id={622} {...p} />,
  623: (p) => <RecurringList id={623} {...p} />,
  626: (p) => <RecurringList id={626} {...p} />,
  683: (p) => <RecurringList id={683} {...p} />,
  684: (p) => <RecurringList id={684} {...p} />,
  698: (p) => <RecurringList id={698} {...p} />,
  704: (p) => <RecurringList id={704} {...p} />,
  713: (p) => <RecurringList id={713} {...p} />,
  718: (p) => <RecurringList id={718} {...p} />,
  723: (p) => <RecurringList id={723} {...p} />,
  728: (p) => <RecurringList id={728} {...p} />,
  733: (p) => <RecurringList id={733} {...p} />,
  734: (p) => <RecurringList id={734} {...p} />,
  737: (p) => <RecurringList id={737} {...p} />,
  738: (p) => <RecurringList id={738} {...p} />,
  824: (p) => <RecurringList id={824} {...p} />,
  828: (p) => <RecurringList id={828} {...p} />,
  829: (p) => <RecurringList id={829} {...p} />,
  834: (p) => <RecurringList id={834} {...p} />,
  850: (p) => <RecurringList id={850} {...p} />,
  851: (p) => <RecurringList id={851} {...p} />,
  859: (p) => <RecurringList id={859} {...p} />,
  874: (p) => <RecurringList id={874} {...p} />,
  881: (p) => <RecurringList id={881} {...p} />,
  887: (p) => <RecurringList id={887} {...p} />,
  889: (p) => <RecurringList id={889} {...p} />,
  892: (p) => <RecurringList id={892} {...p} />,
  894: (p) => <RecurringList id={894} {...p} />,
  895: (p) => <RecurringList id={895} {...p} />,
  900: (p) => <RecurringList id={900} {...p} />,
  941: (p) => <RecurringList id={941} {...p} />,
  949: (p) => <RecurringList id={949} {...p} />,
  951: (p) => <RecurringList id={951} {...p} />,
  954: (p) => <RecurringList id={954} {...p} />,
  960: (p) => <RecurringList id={960} {...p} />,
  970: (p) => <RecurringList id={970} {...p} />,
  974: (p) => <RecurringList id={974} {...p} />,
  983: (p) => <RecurringList id={983} {...p} />,
  984: (p) => <RecurringList id={984} {...p} />,
  995: (p) => <RecurringList id={995} {...p} />,
  999: (p) => <RecurringList id={999} {...p} />,
  606: (p) => <RecurringList id={606} {...p} />,
  1000: (p) => <RecurringList id={1000} {...p} />,
  403: (p) => <RecurringList id={403} {...p} />,
  7: (p) => <RecurringList id={7} {...p} />,
  61: (p) => <RecurringList id={61} {...p} />,
  92: (p) => <RecurringList id={92} {...p} />,
  631: (p) => <RecurringList id={631} {...p} />,
  331: (p) => <RecurringList id={331} {...p} />,
  311: (p) => <RecurringList id={311} {...p} />,
  236: (p) => <RecurringList id={236} {...p} />,
  434: (p) => <RecurringList id={434} {...p} />,
  411: (p) => <RecurringList id={411} {...p} />,
  689: (p) => <RecurringList id={689} {...p} />,
  226: (p) => <RecurringList id={226} {...p} />,
  725: (p) => <RecurringList id={725} {...p} />,
  716: (p) => <RecurringList id={716} {...p} />,
  730: (p) => <RecurringList id={730} {...p} />,
  709: (p) => <RecurringList id={709} {...p} />,
  719: (p) => <RecurringList id={719} {...p} />,
  387: (p) => <RecurringList id={387} {...p} />,
  965: (p) => <RecurringList id={965} {...p} />,
  393: (p) => <RecurringList id={393} {...p} />,
  389: (p) => <RecurringList id={389} {...p} />,
  395: (p) => <RecurringList id={395} {...p} />,
  640: (p) => <RecurringList id={640} {...p} />,
  582: (p) => <RecurringList id={582} {...p} />,
  591: (p) => <RecurringList id={591} {...p} />,
  379: (p) => <RecurringList id={379} {...p} />,
  367: (p) => <RecurringList id={367} {...p} />,
  228: (p) => <RecurringList id={228} {...p} />,
  417: (p) => <RecurringList id={417} {...p} />,
  329: (p) => <RecurringList id={329} {...p} />,
  703: (p) => <RecurringList id={703} {...p} />,
  602: (p) => <RecurringList id={602} {...p} />,
  593: (p) => <RecurringList id={593} {...p} />,
  240: (p) => <RecurringList id={240} {...p} />,
  394: (p) => <RecurringList id={394} {...p} />,
  326: (p) => <RecurringList id={326} {...p} />,
  600: (p) => <RecurringList id={600} {...p} />,
  310: (p) => <RecurringList id={310} {...p} />,
  366: (p) => <RecurringList id={366} {...p} />,
  408: (p) => <RecurringList id={408} {...p} />,
  681: (p) => <RecurringList id={681} {...p} />,
  705: (p) => <RecurringList id={705} {...p} />,
  706: (p) => <RecurringList id={706} {...p} />,
  711: (p) => <RecurringList id={711} {...p} />,
  47: (p) => <ScalarForm id={47} {...p} />,
  50: (p) => <ScalarForm id={50} {...p} />,
  107: (p) => <ScalarForm id={107} {...p} />,
  553: (p) => <ScalarForm id={553} {...p} />,
  87: (p) => <ScalarForm id={87} {...p} />,
  118: (p) => <ScalarForm id={118} {...p} />,
  224: (p) => <ScalarForm id={224} {...p} />,
  142: (p) => <ScalarForm id={142} {...p} />,
  149: (p) => <ScalarForm id={149} {...p} />,
  24: (p) => <ScalarForm id={24} {...p} />,
  44: (p) => <ScalarForm id={44} {...p} />,
  156: (p) => <ScalarForm id={156} {...p} />,
  157: (p) => <ScalarForm id={157} {...p} />,
  139: (p) => <ScalarForm id={139} {...p} />,
  154: (p) => <ScalarForm id={154} {...p} />,
  155: (p) => <ScalarForm id={155} {...p} />,
  218: (p) => <ScalarForm id={218} {...p} />,
  173: (p) => <ScalarForm id={173} {...p} />,
  745: (p) => <ScalarForm id={745} {...p} />,
  437: (p) => <ScalarForm id={437} {...p} />,
  727: (p) => <ScalarForm id={727} {...p} />,
  597: (p) => <ScalarForm id={597} {...p} />,
  284: (p) => <ScalarForm id={284} {...p} />,
  708: (p) => <ScalarForm id={708} {...p} />,
  1011: (p) => <ScalarForm id={1011} {...p} />,
  1021: (p) => <ScalarForm id={1021} {...p} />,
  841: (p) => <ScalarForm id={841} {...p} />,
  137: (p) => <ScalarForm id={137} {...p} />,
  547: (p) => <ScalarForm id={547} {...p} />,
  287: (p) => <ScalarForm id={287} {...p} />,
  943: (p) => <ScalarForm id={943} {...p} />,
  947: (p) => <ScalarForm id={947} {...p} />,
  957: (p) => <ScalarForm id={957} {...p} />,
  876: (p) => <ScalarForm id={876} {...p} />,
  877: (p) => <ScalarForm id={877} {...p} />,
  833: (p) => <ScalarForm id={833} {...p} />,
  845: (p) => <ScalarForm id={845} {...p} />,
  826: (p) => <ScalarForm id={826} {...p} />,
  688: (p) => <ScalarForm id={688} {...p} />,
  707: (p) => <ScalarForm id={707} {...p} />,
  415: (p) => <ScalarForm id={415} {...p} />,
  416: (p) => <ScalarForm id={416} {...p} />,
  448: (p) => <ScalarForm id={448} {...p} />,
  361: (p) => <ScalarForm id={361} {...p} />,
  364: (p) => <ScalarForm id={364} {...p} />,
  374: (p) => <ScalarForm id={374} {...p} />,
  375: (p) => <ScalarForm id={375} {...p} />,
  264: (p) => <ScalarForm id={264} {...p} />,
  268: (p) => <ScalarForm id={268} {...p} />,
  272: (p) => <ScalarForm id={272} {...p} />,
  276: (p) => <ScalarForm id={276} {...p} />,
  280: (p) => <ScalarForm id={280} {...p} />,
  288: (p) => <ScalarForm id={288} {...p} />,
  291: (p) => <ScalarForm id={291} {...p} />,
  380: (p) => <ScalarForm id={380} {...p} />,
  377: (p) => <ScalarForm id={377} {...p} />,
  407: (p) => <ScalarForm id={407} {...p} />,
  292: (p) => <ScalarForm id={292} {...p} />,
  293: (p) => <ScalarForm id={293} {...p} />,
  484: (p) => <ScalarForm id={484} {...p} />,
  740: (p) => <ScalarForm id={740} {...p} />,
  248: (p) => <ScalarForm id={248} {...p} />,
  238: (p) => <ScalarForm id={238} {...p} />,
  742: (p) => <ScalarForm id={742} {...p} />,
  953: (p) => <ScalarForm id={953} {...p} />,
  648: (p) => <ScalarForm id={648} {...p} />,
  656: (p) => <ScalarForm id={656} {...p} />,
  604: (p) => <ScalarForm id={604} {...p} />,
  475: (p) => <ScalarForm id={475} {...p} />,
  285: (p) => <ScalarForm id={285} {...p} />,
  432: (p) => <ScalarForm id={432} {...p} />,
  880: (p) => <ScalarForm id={880} {...p} />,
  852: (p) => <ScalarForm id={852} {...p} />,
  316: (p) => <ScalarForm id={316} {...p} />,
  801: (p) => <ScalarForm id={801} {...p} />,
  726: (p) => <ScalarForm id={726} {...p} />,
  975: (p) => <ScalarForm id={975} {...p} />,
  884: (p) => <ScalarForm id={884} {...p} />,
  748: (p) => <RecurringList id={748} {...p} />,
  749: (p) => <RecurringList id={749} {...p} />,
  755: (p) => <RecurringList id={755} {...p} />,
  436: (p) => <RecurringList id={436} {...p} />,
  433: (p) => <RecurringList id={433} {...p} />,
  438: (p) => <RecurringList id={438} {...p} />,
  179: (p) => <RecurringList id={179} {...p} />,
  303: (p) => <RecurringList id={303} {...p} />,
  879: (p) => <RecurringList id={879} {...p} />,
  259: (p) => <RecurringList id={259} {...p} />,
  1001: (p) => <RecurringList id={1001} {...p} />,
  722: (p) => <RecurringList id={722} {...p} />,
  210: (p) => <RecurringList id={210} {...p} />,
  153: (p) => <RecurringList id={153} {...p} />,
  30: (p) => <RecurringList id={30} {...p} />,
  171: (p) => <RecurringList id={171} {...p} />,
  1013: (p) => <RecurringList id={1013} {...p} />,
  425: (p) => <RecurringList id={425} {...p} />,
  241: (p) => <RecurringList id={241} {...p} />,
  630: (p) => <RecurringList id={630} {...p} />,
  94: (p) => <RecurringList id={94} {...p} />,
  1017: (p) => <RecurringList id={1017} {...p} />,
  575: (p) => <RecurringList id={575} {...p} />,
  338: (p) => <RecurringList id={338} {...p} />,
  283: (p) => <RecurringList id={283} {...p} />,
  1006: (p) => <RecurringList id={1006} {...p} />,
  1008: (p) => <RecurringList id={1008} {...p} />,
  1016: (p) => <RecurringList id={1016} {...p} />,
  903: (p) => <RecurringList id={903} {...p} />,
  967: (p) => <RecurringList id={967} {...p} />,
  955: (p) => <RecurringList id={955} {...p} />,
  835: (p) => <RecurringList id={835} {...p} />,
  837: (p) => <RecurringList id={837} {...p} />,
  910: (p) => <RecurringList id={910} {...p} />,
  629: (p) => <RecurringList id={629} {...p} />,
  878: (p) => <RecurringList id={878} {...p} />,
  891: (p) => <RecurringList id={891} {...p} />,
  319: (p) => <RecurringList id={319} {...p} />,
  617: (p) => <RecurringList id={617} {...p} />,
  670: (p) => <RecurringList id={670} {...p} />,
  351: (p) => <RecurringList id={351} {...p} />,
  567: (p) => <RecurringList id={567} {...p} />,
  314: (p) => <RecurringList id={314} {...p} />,
  412: (p) => <RecurringList id={412} {...p} />,
  164: (p) => <RecurringList id={164} {...p} />,
  167: (p) => <RecurringList id={167} {...p} />,
  174: (p) => <RecurringList id={174} {...p} />,
  181: (p) => <RecurringList id={181} {...p} />,
  189: (p) => <RecurringList id={189} {...p} />,
  198: (p) => <RecurringList id={198} {...p} />,
  178: (p) => <RecurringList id={178} {...p} />,
  442: (p) => <RecurringList id={442} {...p} />,
  443: (p) => <RecurringList id={443} {...p} />,
  445: (p) => <RecurringList id={445} {...p} />,
  450: (p) => <RecurringList id={450} {...p} />,
  451: (p) => <RecurringList id={451} {...p} />,
  460: (p) => <RecurringList id={460} {...p} />,
  463: (p) => <RecurringList id={463} {...p} />,
  467: (p) => <RecurringList id={467} {...p} />,
  469: (p) => <RecurringList id={469} {...p} />,
  473: (p) => <RecurringList id={473} {...p} />,
  486: (p) => <RecurringList id={486} {...p} />,
  488: (p) => <RecurringList id={488} {...p} />,
  490: (p) => <RecurringList id={490} {...p} />,
  492: (p) => <RecurringList id={492} {...p} />,
  494: (p) => <RecurringList id={494} {...p} />,
  501: (p) => <RecurringList id={501} {...p} />,
  502: (p) => <RecurringList id={502} {...p} />,
  508: (p) => <RecurringList id={508} {...p} />,
  510: (p) => <RecurringList id={510} {...p} />,
  512: (p) => <RecurringList id={512} {...p} />,
  514: (p) => <RecurringList id={514} {...p} />,
  516: (p) => <RecurringList id={516} {...p} />,
  520: (p) => <RecurringList id={520} {...p} />,
  522: (p) => <RecurringList id={522} {...p} />,
  524: (p) => <RecurringList id={524} {...p} />,
  532: (p) => <RecurringList id={532} {...p} />,
  534: (p) => <RecurringList id={534} {...p} />,
  538: (p) => <RecurringList id={538} {...p} />,
  544: (p) => <RecurringList id={544} {...p} />,
  546: (p) => <RecurringList id={546} {...p} />,
  548: (p) => <RecurringList id={548} {...p} />,
  550: (p) => <RecurringList id={550} {...p} />,
  552: (p) => <RecurringList id={552} {...p} />,
  560: (p) => <RecurringList id={560} {...p} />,
  922: (p) => <RecurringList id={922} {...p} />,
  923: (p) => <RecurringList id={923} {...p} />,
  927: (p) => <RecurringList id={927} {...p} />,
  928: (p) => <RecurringList id={928} {...p} />,
  929: (p) => <RecurringList id={929} {...p} />,
  931: (p) => <RecurringList id={931} {...p} />,
  935: (p) => <RecurringList id={935} {...p} />,
  561: (p) => <RecurringList id={561} {...p} />,
  562: (p) => <RecurringList id={562} {...p} />,
  564: (p) => <RecurringList id={564} {...p} />,
  568: (p) => <RecurringList id={568} {...p} />,
  570: (p) => <RecurringList id={570} {...p} />,
  572: (p) => <RecurringList id={572} {...p} />,
  574: (p) => <RecurringList id={574} {...p} />,
  662: (p) => <RecurringList id={662} {...p} />,
  666: (p) => <RecurringList id={666} {...p} />,
  668: (p) => <RecurringList id={668} {...p} />,
  672: (p) => <RecurringList id={672} {...p} />,
  680: (p) => <RecurringList id={680} {...p} />,
  262: (p) => <RecurringList id={262} {...p} />,
  265: (p) => <RecurringList id={265} {...p} />,
  267: (p) => <RecurringList id={267} {...p} />,
  271: (p) => <RecurringList id={271} {...p} />,
  278: (p) => <RecurringList id={278} {...p} />,
  281: (p) => <RecurringList id={281} {...p} />,
  286: (p) => <RecurringList id={286} {...p} />,
  296: (p) => <RecurringList id={296} {...p} />,
  298: (p) => <RecurringList id={298} {...p} />,
  300: (p) => <RecurringList id={300} {...p} />,
  761: (p) => <RecurringList id={761} {...p} />,
  766: (p) => <RecurringList id={766} {...p} />,
  770: (p) => <RecurringList id={770} {...p} />,
  772: (p) => <RecurringList id={772} {...p} />,
  774: (p) => <RecurringList id={774} {...p} />,
  776: (p) => <RecurringList id={776} {...p} />,
  781: (p) => <RecurringList id={781} {...p} />,
  782: (p) => <RecurringList id={782} {...p} />,
  784: (p) => <RecurringList id={784} {...p} />,
  786: (p) => <RecurringList id={786} {...p} />,
  788: (p) => <RecurringList id={788} {...p} />,
  790: (p) => <RecurringList id={790} {...p} />,
  792: (p) => <RecurringList id={792} {...p} />,
  796: (p) => <RecurringList id={796} {...p} />,
  798: (p) => <RecurringList id={798} {...p} />,
  802: (p) => <RecurringList id={802} {...p} />,
  806: (p) => <RecurringList id={806} {...p} />,
  812: (p) => <RecurringList id={812} {...p} />,
  816: (p) => <RecurringList id={816} {...p} />,
  820: (p) => <RecurringList id={820} {...p} />,
  645: (p) => <RecurringList id={645} {...p} />,
  647: (p) => <RecurringList id={647} {...p} />,
  651: (p) => <RecurringList id={651} {...p} />,
  653: (p) => <RecurringList id={653} {...p} />,
  659: (p) => <RecurringList id={659} {...p} />,
  660: (p) => <RecurringList id={660} {...p} />,
  901: (p) => <RecurringList id={901} {...p} />,
  902: (p) => <RecurringList id={902} {...p} />,
  904: (p) => <RecurringList id={904} {...p} />,
  906: (p) => <RecurringList id={906} {...p} />,
  912: (p) => <RecurringList id={912} {...p} />,
  914: (p) => <RecurringList id={914} {...p} />,
  916: (p) => <RecurringList id={916} {...p} />,
  918: (p) => <RecurringList id={918} {...p} />,
  101: (p) => <RecurringList id={101} {...p} />,
  102: (p) => <RecurringList id={102} {...p} />,
  103: (p) => <RecurringList id={103} {...p} />,
  110: (p) => <RecurringList id={110} {...p} />,
  111: (p) => <RecurringList id={111} {...p} />,
  113: (p) => <RecurringList id={113} {...p} />,
  116: (p) => <RecurringList id={116} {...p} />,
  126: (p) => <RecurringList id={126} {...p} />,
  141: (p) => <RecurringList id={141} {...p} />,
  143: (p) => <RecurringList id={143} {...p} />,
  144: (p) => <RecurringList id={144} {...p} />,
  146: (p) => <RecurringList id={146} {...p} />,
  150: (p) => <RecurringList id={150} {...p} />,
  160: (p) => <RecurringList id={160} {...p} />,
  245: (p) => <RecurringList id={245} {...p} />,
  251: (p) => <RecurringList id={251} {...p} />,
  253: (p) => <RecurringList id={253} {...p} />,
  257: (p) => <RecurringList id={257} {...p} />,
  260: (p) => <RecurringList id={260} {...p} />,
  747: (p) => <RecurringList id={747} {...p} />,
  759: (p) => <RecurringList id={759} {...p} />,
  108: (p) => <RecurringList id={108} {...p} />,
  109: (p) => <RecurringList id={109} {...p} />,
  114: (p) => <RecurringList id={114} {...p} />,
  129: (p) => <RecurringList id={129} {...p} />,
  131: (p) => <RecurringList id={131} {...p} />,
  147: (p) => <RecurringList id={147} {...p} />,
  185: (p) => <RecurringList id={185} {...p} />,
  191: (p) => <RecurringList id={191} {...p} />,
  194: (p) => <RecurringList id={194} {...p} />,
  199: (p) => <RecurringList id={199} {...p} />,
  246: (p) => <RecurringList id={246} {...p} />,
  250: (p) => <RecurringList id={250} {...p} />,
  254: (p) => <RecurringList id={254} {...p} />,
  270: (p) => <RecurringList id={270} {...p} />,
  274: (p) => <RecurringList id={274} {...p} />,
  289: (p) => <RecurringList id={289} {...p} />,
  297: (p) => <RecurringList id={297} {...p} />,
  299: (p) => <RecurringList id={299} {...p} />,
  447: (p) => <RecurringList id={447} {...p} />,
  455: (p) => <RecurringList id={455} {...p} />,
  466: (p) => <RecurringList id={466} {...p} />,
  468: (p) => <RecurringList id={468} {...p} />,
  485: (p) => <RecurringList id={485} {...p} />,
  487: (p) => <RecurringList id={487} {...p} />,
  489: (p) => <RecurringList id={489} {...p} />,
  491: (p) => <RecurringList id={491} {...p} />,
  497: (p) => <RecurringList id={497} {...p} />,
  499: (p) => <RecurringList id={499} {...p} />,
  505: (p) => <RecurringList id={505} {...p} />,
  507: (p) => <RecurringList id={507} {...p} />,
  509: (p) => <RecurringList id={509} {...p} />,
  513: (p) => <RecurringList id={513} {...p} />,
  515: (p) => <RecurringList id={515} {...p} />,
  517: (p) => <RecurringList id={517} {...p} />,
  519: (p) => <RecurringList id={519} {...p} />,
  525: (p) => <RecurringList id={525} {...p} />,
  529: (p) => <RecurringList id={529} {...p} />,
  537: (p) => <RecurringList id={537} {...p} />,
  543: (p) => <RecurringList id={543} {...p} />,
  555: (p) => <RecurringList id={555} {...p} />,
  559: (p) => <RecurringList id={559} {...p} />,
  571: (p) => <RecurringList id={571} {...p} />,
  573: (p) => <RecurringList id={573} {...p} />,
  577: (p) => <RecurringList id={577} {...p} />,
  579: (p) => <RecurringList id={579} {...p} />,
  641: (p) => <RecurringList id={641} {...p} />,
  644: (p) => <RecurringList id={644} {...p} />,
  646: (p) => <RecurringList id={646} {...p} />,
  650: (p) => <RecurringList id={650} {...p} />,
  652: (p) => <RecurringList id={652} {...p} />,
  654: (p) => <RecurringList id={654} {...p} />,
  658: (p) => <RecurringList id={658} {...p} />,
  663: (p) => <RecurringList id={663} {...p} />,
  667: (p) => <RecurringList id={667} {...p} />,
  669: (p) => <RecurringList id={669} {...p} />,
  671: (p) => <RecurringList id={671} {...p} />,
  679: (p) => <RecurringList id={679} {...p} />,
  750: (p) => <RecurringList id={750} {...p} />,
  752: (p) => <RecurringList id={752} {...p} />,
  763: (p) => <RecurringList id={763} {...p} />,
  765: (p) => <RecurringList id={765} {...p} />,
  767: (p) => <RecurringList id={767} {...p} />,
  769: (p) => <RecurringList id={769} {...p} />,
  771: (p) => <RecurringList id={771} {...p} />,
  773: (p) => <RecurringList id={773} {...p} />,
  775: (p) => <RecurringList id={775} {...p} />,
  779: (p) => <RecurringList id={779} {...p} />,
  783: (p) => <RecurringList id={783} {...p} />,
  787: (p) => <RecurringList id={787} {...p} />,
  789: (p) => <RecurringList id={789} {...p} />,
  791: (p) => <RecurringList id={791} {...p} />,
  793: (p) => <RecurringList id={793} {...p} />,
  795: (p) => <RecurringList id={795} {...p} />,
  797: (p) => <RecurringList id={797} {...p} />,
  803: (p) => <RecurringList id={803} {...p} />,
  805: (p) => <RecurringList id={805} {...p} />,
  809: (p) => <RecurringList id={809} {...p} />,
  811: (p) => <RecurringList id={811} {...p} />,
  815: (p) => <RecurringList id={815} {...p} />,
  819: (p) => <RecurringList id={819} {...p} />,
  909: (p) => <RecurringList id={909} {...p} />,
  911: (p) => <RecurringList id={911} {...p} />,
  915: (p) => <RecurringList id={915} {...p} />,
  917: (p) => <RecurringList id={917} {...p} />,
  919: (p) => <RecurringList id={919} {...p} />,
  924: (p) => <RecurringList id={924} {...p} />,
  930: (p) => <RecurringList id={930} {...p} />,
  938: (p) => <RecurringList id={938} {...p} />,
  1002: (p) => <RecurringList id={1002} {...p} />,
  1003: (p) => <RecurringList id={1003} {...p} />,
  1004: (p) => <RecurringList id={1004} {...p} />,
  1005: (p) => <RecurringList id={1005} {...p} />,
  1007: (p) => <RecurringList id={1007} {...p} />,
  1010: (p) => <RecurringList id={1010} {...p} />,
  1012: (p) => <RecurringList id={1012} {...p} />,
  1014: (p) => <RecurringList id={1014} {...p} />,
  1018: (p) => <RecurringList id={1018} {...p} />,
  195: (p) => <RecurringList id={195} {...p} />,
  456: (p) => <RecurringList id={456} {...p} />,
  462: (p) => <RecurringList id={462} {...p} />,
  483: (p) => <RecurringList id={483} {...p} />,
  493: (p) => <RecurringList id={493} {...p} />,
  643: (p) => <RecurringList id={643} {...p} />,
  511: (p) => <RecurringList id={511} {...p} />,
  813: (p) => <RecurringList id={813} {...p} />,
  808: (p) => <RecurringList id={808} {...p} />,
  753: (p) => <RecurringList id={753} {...p} />,
  1009: (p) => <RecurringList id={1009} {...p} />,
  145: (p) => <RecurringList id={145} {...p} />,
  714: (p) => <DatedSteps id={714} {...p} />,
  533: (p) => <DatedSteps id={533} {...p} />,
  677: (p) => <DatedSteps id={677} {...p} />,
  777: (p) => <DatedSteps id={777} {...p} />,
  612: (p) => <DatedSteps id={612} {...p} />,
  607: (p) => <DatedSteps id={607} {...p} />,
  215: (p) => <DatedSteps id={215} {...p} />,
  956: (p) => <YesNoLog id={956} {...p} />,
  558: (p) => <YesNoLog id={558} {...p} />,
  818: (p) => <YesNoLog id={818} {...p} />,
  799: (p) => <YesNoLog id={799} {...p} />,
  557: (p) => <ActivityLog id={557} {...p} />,
  128: CompareMonths,
  130: BaselineBudget,
  121: (p) => <EnvelopeBoard id={121} {...p} />,
  132: (p) => <EnvelopeBoard id={132} {...p} />,
  405: RepairPhotos,
  800: DhikrCounter,
  717: DesignNotebook,
  381: PhotoWardrobe,
  360: RoomTimer,
  306: FamilyQuiz,
  869: ArticleArchive,
  85: WeeklyShopping,
  202: HomeworkBoard,
  269: HabitTracker,
  1: MealPlanner,
};
// SYNC-WITH-WORKSHOP: components rendered in addition to the fields.
const EXTRA_BLOCKS: Record<number, React.ComponentType<any>> = {
  561: JournalNotebook,
  88: ListTemplates,
  710: ProductPhoto,
  702: CraftGallery,
};
// SYNC-WITH-WORKSHOP: fields hidden because a special block owns them.
const HIDDEN_FIELDS: Record<number, string[]> = { 702: ['photos'], 710: ['photo'] };
// SYNC-WITH-WORKSHOP: output slices for copy-card tools.
const COPY_SLICES: Record<number, [string, string]> = {
  880: ['بداية بطاقة مراجعة للمشاركة اليدوية بعد مراجعتك:', 'نهاية بطاقة المراجعة.'],
  711: ['بداية وصف القطعة للمراجعة والنسخ اليدوي فقط:', 'نهاية وصف القطعة.'],
  606: ['بداية مسودة دعوة عامة للمراجعة والنسخ اليدوي فقط:', 'نهاية مسودة الدعوة.'],
  700: ['بداية مسودة للعميل للمراجعة والنسخ اليدوي فقط:', 'نهاية مسودة العميل.'],
};

// OutputActions — print / share / download for a finished result.
// Everything is on-device: print uses the browser dialog, share uses the
// system share sheet when available and falls back to copying, download
// saves a plain-text file. Nothing is uploaded anywhere.
function OutputActions({ id, name, text }: { id: number; name: string; text: string }) {
  const [status, setStatus] = React.useState('');
  async function share() {
    const payload = { title: `ست البيت — ${name}`, text };
    try {
      if ((navigator as any).share) {
        await (navigator as any).share(payload);
        setStatus('تمت المشاركة');
        return;
      }
      throw new Error('no-share');
    } catch (e: any) {
      if (e && e.name === 'AbortError') { setStatus(''); return; }
      try {
        await navigator.clipboard.writeText(text);
        setStatus('المشاركة غير متاحة هنا، فنسخنا النتيجة بدلًا منها');
      } catch {
        setStatus('تعذرت المشاركة والنسخ التلقائي، حددي النص وانسخيه يدويًا');
      }
    }
  }
  function download() {
    try {
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `set-elbeit-${id}.txt`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatus('نزلت النتيجة كملف نصي على جهازك');
    } catch {
      setStatus('تعذر التنزيل على هذا المتصفح');
    }
  }
  return (
    <>
      <button type="button" className="seb-btn" onClick={() => window.print()}>🖨️ طباعة النتيجة</button>
      <button type="button" className="seb-btn" onClick={share}>📤 مشاركة</button>
      <button type="button" className="seb-btn" onClick={download}>⬇️ تنزيل كملف</button>
      <span role="status" className="seb-hint">{status}</span>
    </>
  );
}

export function ToolPage({ params }: { params?: { id: string } }) {
  const id = Number(params?.id);
  const meta = toolById(id);
  const def = (definitions as any[]).find(d => d.id === id);

  if (isHiddenForLaunch(id)) {
    return (
      <Shell active="tools">
        <div className="seb-empty">
          <span className="seb-empty-icon" aria-hidden="true" style={{ display: 'inline-grid', placeItems: 'center', marginInline: 'auto' }}>
            <SebIcon name="tools" size={34} />
          </span>
          هذه الأداة غير معروضة في الإطلاق الحالي. يمكنكِ تصفح الأدوات المتاحة.
          <div className="seb-actions" style={{ justifyContent: 'center' }}>
            <a className="seb-btn" href="#/tools">تصفحي الأدوات الجاهزة</a>
            <a className="seb-btn" href="#/">الرئيسية</a>
          </div>
        </div>
      </Shell>
    );
  }
  if (!meta || !def) {
    return (
      <Shell active="tools">
        <div className="seb-empty">
          <span className="seb-empty-icon" aria-hidden="true" style={{ display: 'inline-grid', placeItems: 'center', marginInline: 'auto' }}>
            <SebIcon name="tools" size={34} />
          </span>
          {meta
            ? `الأداة ${id} (${meta.name}) لم تنفذ بعد. حالتها الحقيقية في سجل الألف.`
            : `لا توجد أداة برقم ${id}.`}
          <div className="seb-actions" style={{ justifyContent: 'center' }}>
            <a className="seb-btn" href="#/tools">تصفحي الأدوات الجاهزة</a>
            <a className="seb-btn" href="#/pricing">الباقات والتفعيل</a>
          </div>
        </div>
      </Shell>
    );
  }
  if(id===514)return <DiaryGate>{(initial,control,version)=>
    <ToolRunner key={'diary-'+version} id={id} def={def} meta={meta} initial={initial} diary={control}/>
  }</DiaryGate>;
  return <ToolRunner key={id} id={id} def={def} meta={meta} />;
}

function ToolRunner({ id, def, meta, initial={}, diary }: {
  id:number; def:any; meta:any; initial?:Record<string,string>;
  diary?: React.ComponentProps<typeof DiaryLock>['control'];
}) {
  const ent = useEntitlement();
  const unlocked = hasToolAccess(meta, ent.plan);
  const pack = requiredPackFor(meta);
  const savePrefKey = 'seb.toolsave.v1';
  const [saveOn, setSaveOn] = React.useState(() => { try { return localStorage.getItem(savePrefKey) !== '0'; } catch { return true; } });
  const exampleHold = React.useRef(false);
  const [exampleNote, setExampleNote] = React.useState('');
  const [values, setValues] = React.useState<Record<string, string>>(() => {
    if (Object.keys(initial).length) return initial;
    try { if (localStorage.getItem(savePrefKey) === '0') return initial; } catch { /* storage blocked */ }
    return getDraft(id)?.inputs || initial;
  });
  const [output, setOutput] = React.useState<string[]>([]);
  const [error, setError] = React.useState('');
  const [fav, setFav] = React.useState(() => isFavorite(id));

  const themeOptions = themesFor(meta);
  const [theme, chooseTheme] = useTheme(themeOptions);
  React.useEffect(() => { pushRecent(id); }, [id]);
  React.useEffect(() => {
    if (!saveOn || diary?.enabled || id === 514 || exampleHold.current) return;
    if (!Object.values(values).some(v => String(v || '').trim())) {
      clearDraft(id);
      return;
    }
    saveDraft(id, values);
  }, [id, values, saveOn, diary?.enabled]);

  function change(key: string, value: string) {
    setValues({ ...values, [key]: value });
    setOutput([]);
    setError('');
  }
  const [mediaVersion,resetMedia] = React.useReducer((v:number)=>v+1,0);
  function exampleValues() {
    return Object.fromEntries(def.fields.map(([key, , example]: string[]) => [key, example]));
  }
  function sameInputs(a: Record<string, string>, b: Record<string, string>) {
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    for (const key of keys) if (String(a[key] ?? '') !== String(b[key] ?? '')) return false;
    return true;
  }
  function fillExample() {
    resetMedia();
    exampleHold.current = true;
    setExampleNote(getDraft(id) ? 'المثال معروض للمراجعة ولم يستبدل المدخلات المحفوظة. أي تعديل بعد المثال يُحفظ.' : 'المثال معروض للمراجعة. لن يُحفظ حتى تعدّليه.');
    setValues(exampleValues());
    setOutput([]);
    setError('');
  }
  function reset() {
    resetMedia();
    exampleHold.current = false;
    setExampleNote('');
    setValues({});
    setOutput([]);
    setError('');
    if (saveOn && !diary?.enabled) clearDraft(id);
  }
  function updateForm(v: Record<string,string>) {
    if (sameInputs(v, exampleValues())) {
      exampleHold.current = true;
      setExampleNote(getDraft(id) ? 'المثال معروض للمراجعة ولم يستبدل المدخلات المحفوظة. أي تعديل بعد المثال يُحفظ.' : 'المثال معروض للمراجعة. لن يُحفظ حتى تعدّليه.');
    } else if (exampleHold.current) {
      exampleHold.current = false;
      setExampleNote('');
    }
    if (id===702 && v.photos && v.photos!=='لا صور') {
      const keys = new Set((v.items||'').split('\n').map(row=>row.split('|')[0].trim()));
      const photos = v.photos.split('\n').filter(row=>keys.has(row.split('|')[0].trim())).join('\n');
      v={...v,photos:photos||'لا صور'};
    }
    if (id === 145) {
      const {drawTime, drawOrder, agreement, ...inputs} = v;
      v = inputs;
    }
    setValues(v);
    setOutput([]);
    setError('');
  }
  function restoreForm(v: Record<string,string>) {
    if(id===381 && v.records) {
      try {
        const rows=JSON.parse(v.records);
        if(Array.isArray(rows))v={...v,records:JSON.stringify(rows.map(r=>({...r,photo:false})))};
      } catch { /* The original validator displays the invalid record error. */ }
    }
    if(id===405) v={...v,beforePhoto:'لا',afterPhoto:'لا',receiptPhoto:'لا'};
    if (id === 702) v = {...v, photos: 'لا صور'};
    setValues(v);
    setError('');
    setOutput([]);
    if (id === 145 && v.drawOrder) {
      try { setOutput(run(145, v)); }
      catch (e: any) { setError(e.message); }
    }
  }
  const paperMode=(id===316&&['letters','color'].includes(values.paper))||(id===708&&['skirt','curtain'].includes(values.paper));
  const dailyPanel = React.useRef<HTMLElement>(null);
  function useDailyResult(v:Record<string,string>) {
    updateForm(v);
    setOutput(run(id,v));
    requestAnimationFrame(()=>{
      const field = dailyPanel.current?.querySelector<HTMLElement>('textarea, input:not([type="hidden"]), select');
      field?.focus({preventScroll:true});
      field?.scrollIntoView({block:'center'});
    });
  }
  function applyValues(v:Record<string,string>){
    setValues(v);
    try{setOutput(run(id,v));setError('')}
    catch{setOutput([]);setError('')}
  }
  function compute(redraw = false) {
    try {
      let current = values;
      if (id === 145 && (redraw || !values.drawOrder)) {
        const order = drawSavingsOrder(values).map(row => row.ref);
        current = { ...values, drawOrder: JSON.stringify(order), drawTime: new Date().toISOString(), agreement: '' };
        setValues(current);
      }
      setOutput(run(id, current));
      setError('');
    } catch (e: any) {
      setError(e.message);
      setOutput([]);
    }
  }
  function toggleFav() {
    const r = toggleFavorite(id);
    setFav(r.favorites.includes(id));
  }

  const ltr = LTR_IDS.includes(id);
  const hidden = HIDDEN_FIELDS[id] || [];
  const MainSpecial = MAIN_SPECIALS[id];
  const ExtraBlock = EXTRA_BLOCKS[id];
  const done = Number(String(values.completed || '').replace(/[٠-٩]/g, c => String(c.charCodeAt(0) - 1632)));
  const slice = COPY_SLICES[id];
  const copyText = slice ? output.slice(output.indexOf(slice[0]) + 1, output.indexOf(slice[1])) : output;

  return (
    <Shell active="tools">
      <section className="seb-toolhead">
        <p className="seb-crumbs">
          <a href="#/tools">الأدوات</a>
          {meta.catN > 0 && <> · <a href={`#/tools?cat=${meta.catN}`}>{meta.catTitle}</a></>}
          {' '}· {id}
        </p>
        <div className="seb-toolhead-row">
          <div>
            <h1>
              {meta.name}
              {isGuidanceOpenTool(meta) && <span className="seb-badge guidance">إرشادية مفتوحة</span>}
            </h1>
            <p>{plainArabic(meta.detail)}</p>
          </div>
          <button className={'seb-fav' + (fav ? ' on' : '')} onClick={toggleFav} aria-pressed={fav} aria-label={fav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}>
            <SebIcon name={fav ? 'heart' : 'heartOutline'} size={18} filled={fav} />
            {fav ? 'في المفضلة' : 'احفظيها'}
          </button>
        </div>
        {themeOptions.length > 1 && (
          <div className="seb-themes seb-track" role="group" aria-label="اختاري مظهر الأداة">
            <SlidingMark group="themes" value={theme}/>
            <span>المظهر:</span>
            {themeOptions.map(o => (
              <button key={o.key} type="button" data-theme-btn={o.key} aria-pressed={theme === o.key} onClick={() => chooseTheme(o.key)}>
                <span className="seb-chip-ico"><SegmentEmblem seg={o.key} size={20} /></span>
                {o.label}
              </button>
            ))}
          </div>
        )}
        {meta.extra && <p className="seb-note">إضافة بحثية خارج الألف الأصلية.</p>}
      </section>

      <section className="seb-panel" ref={dailyPanel}>
        {(!unlocked || !SPECIAL_HEADS[id]) && (
          <details className="seb-disclaimer">
            <summary>تنبيه مختصر: راجعي الحدود قبل الاعتماد على النتيجة.</summary>
            <SensitiveNotice id={id} />
          </details>
        )}
        {!unlocked ? (
          <div className="seb-lock-card" role="region" aria-label="أداة ضمن الباقات المدفوعة">
            <span className="seb-badge lock">
              🔒 متاحة في {pack === 'full' ? 'باقة ست البيت الكاملة' : `${planLabel(pack)} أو الباقة الكاملة`}
            </span>
            <h2>هذه الأداة جزء من {planLabel(pack)}</h2>
            <p className="seb-hint">
              أنتِ حالياً على {planLabel(ent.plan)} (تفتح {visibleFreeCount()} أداة مجانية للتجربة اليومية). يمكنكِ فتح هذه الأداة مع كامل باقتها أو فتح كل الـ {visibleToolCount()} أداة دفعة واحدة.
            </p>
            <div className="seb-actions">
              <a className="seb-btn primary" href={`#/pricing?pack=${pack}`}>عرض الباقة والتفعيل</a>
              {canPreviewDemo() && (
                <button type="button" className="seb-btn" onClick={() => activatePreview(pack, 'once')}>
                  تجربة الأداة بالمعاينة المحلية
                </button>
              )}
              <a className="seb-btn" href="#/tools">تصفحي الـ {visibleFreeCount()} أداة المجانية</a>
            </div>
          </div>
        ) : (
          <>
        {[1,82,123,321,341].includes(id) && !Object.values(values).some(Boolean) &&
          <DailyStart key={id} id={id} apply={useDailyResult} />}
        {(extendedLimits[id]||LIMITS[id]) && (
          <details className="seb-disclaimer">
            <summary>حدود هذه الوظيفة</summary>
            <Callout title="حدود هذه الوظيفة">{plainArabic(extendedLimits[id]||LIMITS[id])}</Callout>
          </details>
        )}
        {ltr && (
          <Paragraph>كل سجل في سطر مستقل بأعمدته. التاريخ بصيغة 2026-12-01 والوقت 09:00.</Paragraph>
        )}

        {SPECIAL_HEADS[id] && (() => { const h = SPECIAL_HEADS[id][theme] ?? Object.values(SPECIAL_HEADS[id])[0]; return (
          <div className="seb-env" data-tool={id}>
            <h2>{h[0]}</h2><p className="seb-env-hint">{h[1]}</p>
            {specialNotice(id, specialIdx(specialCats)).map((n: any) => <aside key={n.domain} data-notice={n.domain} className="seb-allow-card"><p className="seb-env-key">{n.title}</p>{n.lines.map((l: string, i: number) => <p key={i}>{l}</p>)}</aside>)}
          </div>); })()}
        {[316,708].includes(id)&&<React.Suspense fallback={<p className="seb-loading">تجهيز الورقة…</p>}>
          <Paper id={id} values={values} change={change}/>
        </React.Suspense>}
        {paperMode?null:MainSpecial ? (
          <React.Suspense fallback={<p role="status" className="seb-loading">جارٍ تجهيز الأداة...</p>}>
            <MainSpecial key={mediaVersion} theme={theme} values={values} drawOutput={output} onChange={updateForm} />
          </React.Suspense>
        ) : (
          <div className="set-fields">
            {def.fields.filter(([key]: string[]) => !hidden.includes(key)).map(([key, label, example, type]: string[]) =>
              type === 'multiline' && isRowsField(label) ? (
                <RowsField key={key} fieldKey={key} label={plainArabic(label)} example={example} value={values[key] ?? ''} onChange={(v: string) => change(key, v)} />
              ) : type === 'multiline' ? (
                <label className="set-field" key={key}>{plainArabic(label)}
                  <textarea
                    dir={ltr ? 'ltr' : undefined}
                    aria-label={label}
                    value={ltr ? (values[key] ?? '').replace(/(\d{4}-\d{2}(?:-\d{2})?(?: \d{2}:\d{2})?|\d{2}:\d{2})/g, '⁦$1⁩') : (values[key] ?? '')}
                    placeholder={example}
                    onChange={e => change(key, e.target.value.replace(/[⁦⁩]/g, ''))}
                    rows={4}
                  />
                </label>
              ) : (
                <TextField key={key} label={plainArabic(label)} value={values[key] ?? ''} onChange={(v: string) => change(key, v)} placeholder={example} />
              )
            )}
          </div>
        )}

        {ExtraBlock && <ExtraBlock key={mediaVersion} values={values} onChange={(v: any) => { setValues(v); setOutput([]); setError(''); }} />}

        <div className="seb-actions">
          <button hidden={paperMode} className="seb-btn" data-testid="load-example" onClick={fillExample}>تجربة بمثال جاهز</button>
          <button hidden={paperMode} className="seb-btn primary" onClick={() => compute()}>احسبي أو جهزي النص</button>
          {id === 145 && values.drawOrder && <button type="button" className="seb-btn" onClick={() => {
            if (window.confirm('إجراء سحب جديد يلغي الترتيب ومحضر الاتفاق على الشاشة. هل تريدين المتابعة؟')) compute(true);
          }}>إجراء قرعة جديدة</button>}
          <button className="seb-btn" data-testid="clear-inputs" onClick={reset}>مسح المدخلات من الشاشة</button>
        </div>
        {exampleNote && <p className="seb-note" role="status" data-testid="example-note">{exampleNote}</p>}

        {id === 145 && output.length > 0 && <label className="set-field">محضر اتفاق الأعضاء على الترتيب (اختياري)
          <textarea maxLength={1000} value={values.agreement || ''} rows={3}
            placeholder="دوّني تاريخ الاجتماع ومن وافق أو اعترض بأسماء مستعارة"
            onChange={event => restoreForm({...values, agreement: event.target.value})} />
          <small>يحفظ زر الحفظ أدناه آخر ترتيب ومحضر مع الأعضاء على هذا الجهاز. يمكنكِ تنزيل نسخة لكل سحب.</small>
        </label>}
        {id===25&&<React.Suspense fallback={<p className="seb-loading">تحميل الاستيراد…</p>}>
          <RecipeImport key={mediaVersion} values={values} onChange={updateForm}/>
        </React.Suspense>}
        {[966,968,969,971,976,979,980].includes(id)&&<React.Suspense fallback={<p className="seb-loading">إعداد الحديقة…</p>}>
          <Garden key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[582,635,683,687,731].includes(id)&&<React.Suspense fallback={<p className="seb-loading">تجهيز الرابط…</p>}>
          <Exchange key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[210,215,263,270,286,297].includes(id)&&<React.Suspense fallback={<p className="seb-loading">تحميل الاختيارات…</p>}>
          <Family key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[301].includes(id)&&<React.Suspense fallback={<p className="seb-loading">فتح صندوق الأنشطة…</p>}>
          <PlayBox key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[298,303,304,305,319,324].includes(id)&&<React.Suspense fallback={<p className="seb-loading">تحميل الدليل…</p>}>
          <KidGuides key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[307].includes(id)&&<React.Suspense fallback={<p className="seb-loading">فتح الحكايات…</p>}>
          <Storybook key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[385,396,589,610,619,636,670,722].includes(id)&&<React.Suspense fallback={<p className="seb-loading">تجهيز الاقتراحات…</p>}>
          <Practical key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[10,22,30,31,35,38,51,75,76,93].includes(id)&&<React.Suspense fallback={<p className="seb-loading">فتح دليل المطبخ…</p>}>
          <Kitchen key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[821,843,856,865,875].includes(id)&&<React.Suspense fallback={<p className="seb-loading">فتح مكتبة التعلّم…</p>}>
          <Learning key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[822,835,837,838,862,878].includes(id)&&<React.Suspense fallback={<p className="seb-loading">فتح الدليل…</p>}>
          <Catalogs key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[247,282,299,313,314].includes(id)&&<React.Suspense fallback={<p className="seb-loading">تجهيز دليل الأسرة…</p>}>
          <FamilyShelf key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[349,353,402,414,420].includes(id)&&<React.Suspense fallback={<p className="seb-loading">تجهيز دليل البيت…</p>}>
          <HomeCare key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[430,437,440].includes(id)&&<React.Suspense fallback={<p className="seb-loading">تجهيز دليل المرافق…</p>}>
          <UtilityDesk key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[522,523,531,540].includes(id)&&<React.Suspense fallback={<p className="seb-loading">تجهيز دليل الأكل…</p>}>
          <FoodGuide key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[541,545,554,557,559].includes(id)&&<React.Suspense fallback={<p className="seb-loading">تجهيز الحركة…</p>}>
          <Movement key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[607,629,805,863,864,873].includes(id)&&<React.Suspense fallback={<p className="seb-loading">تجهيز رف الأسرة…</p>}>
          <FamilyReading key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[901,903,904,910,913,914,916,919,920].includes(id)&&<React.Suspense fallback={<p className="seb-loading">تحميل دليل الإجراءات…</p>}>
          <Paperwork key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[950,990,991,997].includes(id)&&<React.Suspense fallback={<p className="seb-loading">تحميل دليل العناية والرحلة…</p>}>
          <HomeTrips key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[105,114].includes(id)&&<React.Suspense fallback={<p className="seb-loading">تحميل تقويم الموسم…</p>}>
          <MarketYear key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[151,167,239].includes(id)&&<React.Suspense fallback={<p className="seb-loading">تحميل دليل الأسرة…</p>}>
          <FamilyBudget key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[112].includes(id)&&<React.Suspense fallback={<p className="seb-loading">تحميل أسواق الجملة…</p>}>
          <Wholesale key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[572].includes(id)&&<React.Suspense fallback={<p className="seb-loading">جارٍ التحميل…</p>}>
          <Specialists key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[927,92,120].includes(id)&&<React.Suspense fallback={<p className="seb-loading">جارٍ التحميل…</p>}>
          <PriceDesk key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[774,775,783,786,794,797,799,809,858].includes(id)&&<React.Suspense fallback={<p className="seb-loading">جارٍ التحميل…</p>}>
          <Readings key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[641,654,693,752,918,936].includes(id)&&<React.Suspense fallback={<p className="seb-loading">جارٍ التحميل…</p>}>
          <OfficialGuides key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[116,915].includes(id)&&<React.Suspense fallback={<p className="seb-loading">جارٍ التحميل…</p>}>
          <Samples key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[37,164,174,175,177,188,190,191,459,491,492,497,506,507,508,512,515,519,535,851,855,866].includes(id)&&<React.Suspense fallback={<p className="seb-loading">جارٍ التحميل…</p>}>
          <HealthShelf key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[165,189,485,503,510,772,871].includes(id)&&<React.Suspense fallback={<p className="seb-loading">جارٍ التحميل…</p>}>
          <Checkup key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[163,181,481].includes(id)&&<React.Suspense fallback={<p className="seb-loading">جارٍ التحميل…</p>}>
          <EarlyYears key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[29,110,468,543,544].includes(id)&&<React.Suspense fallback={<p className="seb-loading">جارٍ التحميل…</p>}>
          <CareReview key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {id===632&&<React.Suspense fallback={null}><WeddingAlbum/></React.Suspense>}
        {id===598&&<React.Suspense fallback={<p className="seb-loading">تجهيز مشاركة المشوار…</p>}>
          <TripShare key={mediaVersion}/>
        </React.Suspense>}
        {[59,81,154,171,227,325,446,452,457,461,551,564,581,584,592,646,808,825,859,868,973].includes(id)&&<React.Suspense fallback={<p className="seb-loading">جارٍ التحميل…</p>}>
          <FamilyRoom key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[896,933].includes(id)&&<React.Suspense fallback={<p className="seb-loading">تحميل الدليل المحلي…</p>}>
          <Nearby key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[36,707].includes(id)&&<React.Suspense fallback={<p className="seb-loading">تجهيز الخطوات…</p>}>
          <Illustrations key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {id===140&&<React.Suspense fallback={<p className="seb-loading">تجهيز اليومية…</p>}>
          <Expenses key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[74,762,781,787,790].includes(id)&&<React.Suspense fallback={<p className="seb-loading">إعداد التقويم…</p>}>
          <CalendarTools key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[34,518,530,569,773,994].includes(id)&&<React.Suspense fallback={<p className="seb-loading">تجهيز التفاصيل…</p>}>
          <Daily key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[465,649,653,660,714,844,847,890,900,982,986].includes(id)&&<React.Suspense fallback={<p className="seb-loading">تجهيز الخطة…</p>}>
          <Plans key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {[44,61,159,201,219,232,244,266,424].includes(id)&&<React.Suspense fallback={<p className="seb-loading">تحميل التفاصيل…</p>}>
          <Household key={mediaVersion} id={id} values={values} output={output} apply={applyValues}/>
        </React.Suspense>}
        {mediaConfigs[id] && <React.Suspense fallback={<p className="seb-loading">تجهيز الألبوم…</p>}>
          <MediaPanel key={mediaVersion} id={id} values={values} onRestore={restoreForm} apply={applyValues}/>
        </React.Suspense>}
        {[166,218,444,509,563,580,842].includes(id)&&<React.Suspense fallback={<p className="seb-loading">تجهيز النشاط…</p>}>
          <Activities key={mediaVersion} id={id} values={values} output={output}/>
        </React.Suspense>}
        {reminderIds.includes(id) && <React.Suspense fallback={<p className="seb-loading">تجهيز المواعيد…</p>}>
          <Reminders id={id} values={values} output={output} change={change}/>
        </React.Suspense>}
        {diary&&<DiaryLock key={mediaVersion} control={diary} values={values}/>}
        {id === 902 && output.length > 0 && (
          <FileButton onClick={() => {
            try {
              const blob = new Blob([renewalCalendar(values)], { type: 'text/calendar;charset=utf-8' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'renewals-local.ics';
              a.click();
              setTimeout(() => URL.revokeObjectURL(url), 1000);
            } catch (e: any) { setError(e.message); }
          }}>تنزيل تقويم ICS للاستيراد اليدوي</FileButton>
        )}

        {error && <div role="alert"><Callout title="راجعي المدخلات" tone="danger">{error}</Callout></div>}

        {!paperMode && output.length > 0 && (
          <section aria-live="polite" className="seb-output">
            {id === 142 && (
              <div className="set-progress">
                <label htmlFor="weeks-progress">الأسابيع المعلّمة منتهية: {done} من 52</label>
                <progress id="weeks-progress" aria-label="تقدم الأسابيع المدخل يدويًا" max={52} value={done} />
                <Paragraph>هذا تقدم الأسابيع فقط، وليس نسبة الأموال المودعة.</Paragraph>
              </div>
            )}
            {id === 860 && <FlashCards values={values} />}
            {id === 316 && <Worksheet values={values} />}
            {id === 708 && <CushionPattern values={values} />}
            {id === 310 && <ActivityDraw key={JSON.stringify(values)} values={values} />}
            {id === 318 && <AchievementTimeline key={JSON.stringify(values)} values={values} />}
            {id === 953 && <ClothingPalette values={values} />}
            {id === 343 && <RoomChecklist key={JSON.stringify(values)} values={values} />}
            <SavingsVisuals id={id} values={values} />
            <h2 style={{ marginTop: 0 }}>النتيجة</h2>
            {output.map((line, i) => <Paragraph key={i}>{line.replace(/(\d{4}-\d{2}(?:-\d{2})?(?: \d{2}:\d{2})?|\d{2}:\d{2})/g, '⁦$1⁩')}</Paragraph>)}
            <div className="seb-actions seb-output-actions">
              <CopyButton text={copyText.join('\n')} label="نسخ النتيجة للمراجعة" />
              <OutputActions id={id} name={meta.name} text={copyText.join('\n')} />
            </div>
          </section>
        )}

        <MiniSaasPanel key={'ms' + id} id={id} values={values} output={output} onRestore={(v: any, o: any) => { setValues(v); setOutput(o || []); setError(''); }} />

        <LocalSave protectedMode={diary?.enabled} key={'ls' + id} id={id} values={values} sensitive={noticeFor(id, CAT_INDEX).length > 0} saveOn={saveOn} onSaveOn={(on: boolean) => { setSaveOn(on); try { localStorage.setItem(savePrefKey, on ? '1' : '0'); } catch { /* storage blocked */ } }} onRestore={v=>{resetMedia();restoreForm(v)}} />

        <IntegrationPanel id={id} values={values} output={output} onValues={(v: any) => { setValues(v); setOutput([]); setError(''); }} onOpen={(n: number) => { window.location.hash = '#/tool/' + n; }} />
          </>
        )}
      </section>
    </Shell>
  );
}
