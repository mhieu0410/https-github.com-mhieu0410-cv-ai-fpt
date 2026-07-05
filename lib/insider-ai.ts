import { getCompanyBySlug, getAllCompanySlugs, type Company } from '@/lib/companies-data'

export interface FluffRadarItem {
  fluff_phrase: string
  star_rewrite: string
  reason: string
}

export interface TailoringPillar {
  ats_score: number
  authenticity_score: number
  fluff_radar: FluffRadarItem[]
  tailored_summary: string
}

export interface SecretsPillar {
  company_name: string
  company_tagline: string
  interview_stages: string[]
  culture_rules: string[]
  job_nature: string[]
}

export interface ContextualQuestion {
  question: string
  context_reason: string
  insider_tip: string
}

export interface InterviewPillar {
  context_name: string
  questions: ContextualQuestion[]
}

export interface Insider3In1 {
  company_slug: string
  tailoring: TailoringPillar
  secrets?: SecretsPillar
  interview: InterviewPillar
}

const DEFAULT_FLUFF_RADAR: FluffRadarItem[] = [
  {
    fluff_phrase: 'Có khả năng làm việc nhóm tốt và chịu được áp lực cao trong công việc',
    star_rewrite: 'Đã phối hợp trong nhóm 5-7 kỹ sư hoàn thành dự án đúng hạn dưới thời gian release gấp rút (giảm 20% bug phát sinh sau deploy).',
    reason: 'Từ ngữ văn mẫu AI chung chung, thiếu ngữ cảnh thực tế và số liệu định lượng (%, số người, thời gian).',
  },
  {
    fluff_phrase: 'Am hiểu sâu sắc và đam mê học hỏi công nghệ mới, nhanh chóng thích nghi',
    star_rewrite: 'Tự nghiên cứu và áp dụng thành công kiến trúc Microservices / Next.js vào dự án thực tế trong vòng 2 tuần, cải thiện 35% tốc độ tải trang.',
    reason: 'Nhà tuyển dụng không đánh giá "đam mê" qua lời nói, hãy chứng minh bằng hành động học code và kết quả cụ thể.',
  },
  {
    fluff_phrase: 'Thành thạo nhiều công cụ lập trình, tư duy giải quyết vấn đề đột phá',
    star_rewrite: 'Tối ưu hóa quy trình CI/CD và viết bộ unit test đạt 85% coverage, giúp rút ngắn 30% thời gian kiểm thử trước mỗi đợt phát hành.',
    reason: 'Cụm từ "tư duy đột phá" rỗng tuếch nếu không kèm theo bài toán khó mà bạn đã tự tay giải quyết.',
  },
]

export function build3In1Output(
  targetSlug: string,
  rawResult: { fit_score?: number; matching_skills?: string[]; missing_skills?: string[]; why_good_fit?: string },
  cvAnalysis?: unknown
): Insider3In1 {
  let company = getCompanyBySlug(targetSlug)
  if (!company) {
    company = getCompanyBySlug('fpt-software')
  }

  const fitScore = typeof rawResult.fit_score === 'number' 
    ? (rawResult.fit_score <= 1 ? Math.round(rawResult.fit_score * 100) : Math.round(rawResult.fit_score))
    : 75

  const matchingCount = rawResult.matching_skills?.length || 4
  const missingCount = rawResult.missing_skills?.length || 2
  
  // ATS vs Authenticity Score calculation
  const atsScore = Math.min(98, Math.max(50, fitScore + 4))
  const authenticityScore = Math.min(96, Math.max(60, 88 - (missingCount * 3) + Math.min(10, matchingCount * 2)))

  const tailoring: TailoringPillar = {
    ats_score: atsScore,
    authenticity_score: authenticityScore,
    fluff_radar: DEFAULT_FLUFF_RADAR,
    tailored_summary: company 
      ? `Tập trung làm nổi bật kinh nghiệm thực chiến với ${company.techStack.slice(0, 3).join(', ')}, dùng mô hình STAR và số liệu định lượng để vượt qua bộ lọc ATS của ${company.shortName}.`
      : 'Tập trung làm nổi bật kinh nghiệm thực chiến bằng số liệu định lượng (%, thời gian, quy mô) để chứng minh năng lực thực tế.',
  }

  const secrets: SecretsPillar | undefined = company && company.insiderSecrets ? {
    company_name: company.name,
    company_tagline: company.tagline,
    interview_stages: company.insiderSecrets.interview,
    culture_rules: company.insiderSecrets.culture,
    job_nature: company.insiderSecrets.jobNature,
  } : undefined

  let contextName = 'Dự án thực tế & Hệ thống chịu tải cao'
  let questions: ContextualQuestion[] = [
    {
      question: 'Bạn đã từng xử lý bài toán tối ưu hiệu năng (Performance Optimization) hoặc bottleneck trong hệ thống thực tế chưa? Hãy nêu ví dụ cụ thể theo STAR.',
      context_reason: 'Các dự án tại doanh nghiệp lớn luôn đòi hỏi hệ thống mượt mà, chịu tải cao và không được phép gián đoạn dịch vụ.',
      insider_tip: 'Trình bày rõ chỉ số trước và sau khi tối ưu (vd: giảm query time từ 1200ms xuống 150ms bằng cách đánh index hoặc dùng Redis cache).',
    },
    {
      question: 'Khi gặp một yêu cầu nghiệp vụ (Requirement) chưa rõ ràng hoặc liên tục thay đổi từ khách hàng, bạn đã giao tiếp và xử lý thế nào?',
      context_reason: 'Trong môi trường phát triển phần mềm nhanh (Agile/Scrum), sự thay đổi là tất yếu. Kỹ năng giao tiếp và chủ động làm rõ bài toán là tiêu chí số 1.',
      insider_tip: 'Nhấn mạnh vào việc đặt câu hỏi làm rõ (Clarifying questions), làm prototype nhanh để confirm với Stakeholder/BA thay vì tự ý code mù quáng.',
    },
    {
      question: 'Hãy mô tả một lỗi nghiêm trọng (Critical Bug / Incident) mà bạn hoặc team từng gặp phải trên môi trường Production và cách bạn truy vết xử lý.',
      context_reason: 'Đánh giá khả năng bình tĩnh, tư duy debug hệ thống và tính trách nhiệm (Ownership) khi sự cố xảy ra.',
      insider_tip: 'Không đổ lỗi cho đồng đội. Tập trung vào các bước cô lập lỗi, roll-back hệ thống tạm thời và viết Post-mortem để không tái diễn.',
    },
    {
      question: 'Bạn áp dụng những nguyên tắc Clean Code hoặc Design Pattern nào để đảm bảo code dễ bảo trì khi làm việc trong team lớn?',
      context_reason: 'Codebase doanh nghiệp thường có hàng chục kỹ sư cùng thao tác. Code rác sẽ gây thảm họa nợ kỹ thuật (Technical Debt).',
      insider_tip: 'Nhắc đến nguyên tắc SOLID, DRY, viết Unit Test (Jest/JUnit) và việc tuân thủ quy trình Code Review khắt khe qua Pull Request.',
    },
    {
      question: 'Tại sao bạn chọn ứng tuyển vào vị trí này tại công ty chúng tôi thay vì các công ty công nghệ khác trên thị trường?',
      context_reason: 'Kiểm tra mức độ tìm hiểu thực tế về văn hóa, sản phẩm và sự phù hợp dài hạn (Culture Fit) với định hướng công ty.',
      insider_tip: 'Trích dẫn chính xác một sản phẩm nổi bật hoặc giá trị cốt lõi của công ty (vd: STCo của FPT, Kỷ luật của Viettel, hay thách thức CCU của VNG).',
    },
  ]

  if (company) {
    if (company.slug === 'fpt-software') {
      contextName = 'Outsourcing Nhật Bản / Toàn cầu & Tiêu chuẩn độ tin cậy'
      questions = [
        {
          question: 'Trong các dự án Outsourcing với khách hàng Nhật Bản hoặc Âu-Mỹ, tài liệu kỹ thuật và quy trình giao tiếp cực kỳ khắt khe. Bạn quản lý thời gian thế nào để đảm bảo đúng deadline (On-time Delivery)?',
          context_reason: 'FPT Software phục vụ các khách hàng Fortune 500 toàn cầu. Đúng hạn và đúng cam kết chất lượng (SLA) là sự sống còn.',
          insider_tip: 'Nhấn mạnh quy trình báo cáo tiến độ hàng ngày (Daily Standup / WBS), phát hiện rủi ro trễ hạn từ sớm (Early Warning) và giao tiếp chủ động với BrSE/PM.',
        },
        {
          question: `Với công nghệ ${company.techStack.slice(0, 2).join(' và ')}, bạn đã từng thiết kế hoặc làm việc với hệ thống có kiến trúc thế nào để dễ dàng mở rộng (Scalable) khi khách hàng yêu cầu thêm tính năng?`,
          context_reason: 'Dự án FSoft thường duy trì nhiều năm, yêu cầu kiến trúc linh hoạt để tích hợp module mới mà không làm vỡ hệ thống cũ.',
          insider_tip: 'Đề cập đến kiến trúc phân tầng (Layered Architecture), Microservices hoặc Clean Architecture và cách viết interface/contract rõ ràng.',
        },
        {
          question: 'Bạn hiểu thế nào về tinh thần STCo và văn hóa "Đồng đội - Đổi mới - Đam mê" tại FPT Software? Bạn đã thể hiện tinh thần này thế nào trong công việc cũ?',
          context_reason: 'HR FSoft cực kỳ coi trọng văn hóa STCo (Sáng tạo - Trẻ trung - Hài hước - Gắn kết) để gắn kết hàng chục nghìn nhân sự.',
          insider_tip: 'Thể hiện sự nhiệt thành, tinh thần sẵn sàng hỗ trợ đồng đội ngoài giờ (Teamwork) và không ngại khó khăn khi dự án vào giai đoạn nước rút.',
        },
        {
          question: 'Nếu khách hàng đột ngột thay đổi requirement ngay trước ngày UAT (User Acceptance Testing), bạn sẽ phản ứng và phối hợp với QC/BA ra sao?',
          context_reason: 'Đây là tình huống xảy ra như cơm bữa trong các dự án làm theo đơn đặt hàng của khách hàng lớn.',
          insider_tip: 'Đánh giá độ ảnh hưởng (Impact Analysis), cùng PM thương lượng lại phạm vi release hoặc thực hiện OT có kế hoạch với sự đồng thuận của team.',
        },
        {
          question: 'Khả năng đọc hiểu tài liệu tiếng Anh (hoặc tiếng Nhật) và tự học công nghệ mới của bạn trong thời gian ngắn (1-2 tuần) tốt đến mức nào?',
          context_reason: 'FSoft liên tục thắng các gói thầu công nghệ mới (AI, Cloud, Automotive, Semiconductor), đòi hỏi kỹ sư tự học siêu nhanh.',
          insider_tip: 'Đưa ra ví dụ thực tế về việc tự học một thư viện/framework hoàn toàn mới để áp dụng giải quyết bài toán của dự án kịp thời hạn.',
        },
      ]
    } else if (company.slug === 'viettel') {
      contextName = 'Hệ thống lõi quốc gia & Kỷ luật quân đội tuyệt đối'
      questions = [
        {
          question: 'Hệ thống viễn thông và công nghệ lõi Viettel đòi hỏi độ sẵn sàng (Availability) 99.999%. Bạn thiết kế cơ chế xử lý lỗi (Fault Tolerance) và phục hồi thảm họa (Disaster Recovery) thế nào?',
          context_reason: 'Một sự cố mạng hoặc hệ thống Viettel có thể ảnh hưởng đến hàng chục triệu người dân và an ninh quốc gia.',
          insider_tip: 'Trình bày kiến trúc High Availability (HA), cơ chế Retry/Circuit Breaker, Failover tự động và việc backup dữ liệu đa vùng.',
        },
        {
          question: 'Văn hóa Viettel là "Kỷ luật quân đội" và "Thực tiễn là tiêu chuẩn kiểm nghiệm chân lý". Bạn đối mặt thế nào với áp lực công việc cực cao và yêu cầu tuân thủ quy trình bảo mật tuyệt đối?',
          context_reason: 'Viettel có môi trường làm việc nghiêm ngặt nhất: không mang điện thoại vào khu bảo mật, tuân thủ chỉ đạo và làm việc cường độ lớn.',
          insider_tip: 'Thể hiện sự tôn trọng kỷ luật, tác phong đúng giờ, bảo mật thông tin và quan điểm coi áp lực là động lực rèn luyện bản lĩnh nghề nghiệp.',
        },
        {
          question: `Với nền tảng kỹ thuật ${company.techStack.slice(0, 3).join(', ')}, bạn có hiểu biết sâu về quản lý bộ nhớ (Memory Management), xử lý luồng (Threading) hay tối ưu ở tầng hệ điều hành/Linux Kernel không?`,
          context_reason: 'Viettel làm chủ công nghệ lõi (Chip, 5G, Radar, Cloud), không chỉ dùng framework ăn sẵn mà can thiệp sâu vào tầng dưới.',
          insider_tip: 'Nếu là Dev C/C++/Java, hãy nói sâu về cách tránh Memory Leak, cơ chế Garbage Collection hoặc tối ưu I/O trên Linux.',
        },
        {
          question: 'Khi được giao một nhiệm vụ rất khó, chưa từng có tiền lệ tại Việt Nam và thời gian hoàn thành cực ngắn, thái độ và phương pháp tiếp cận của bạn là gì?',
          context_reason: 'Viettel luôn đặt mục tiêu thách thức, đi đầu trong các công nghệ mới nhất của đất nước.',
          insider_tip: 'Thể hiện tinh thần "Nhiệm vụ nào cũng hoàn thành, khó khăn nào cũng vượt qua", chia nhỏ bài toán, nghiên cứu ngày đêm và báo cáo tiến độ liên tục.',
        },
        {
          question: 'Bạn có sẵn sàng đi công tác tại các tỉnh thành hoặc thị trường nước ngoài (châu Phi, Mỹ Latinh, Đông Nam Á) khi Tập đoàn điều động không?',
          context_reason: 'Viettel đang đầu tư và vận hành mạng viễn thông tại 11 quốc gia trên thế giới.',
          insider_tip: 'Thể hiện sự sẵn sàng cống hiến, thích nghi với môi trường đa văn hóa và coi đó là cơ hội phát triển vượt bậc.',
        },
      ]
    } else if (company.slug === 'vng') {
      contextName = 'Hệ thống B2C chịu tải hàng chục triệu CCU & Sản phẩm số'
      questions = [
        {
          question: 'Với hệ thống phục vụ hàng chục triệu người dùng đồng thời (CCU) như Zalo hay VNGGames, bạn giải quyết bài toán Concurrency (thao tác đồng thời) và Race Condition thế nào?',
          context_reason: 'Hệ thống VNG xử lý lượng traffic khổng lồ, đặc biệt vào giờ cao điểm hoặc sự kiện game mới ra mắt.',
          insider_tip: 'Giải thích sâu về cơ chế Distributed Lock (dùng Redis/Zookeeper), Optimistic vs Pessimistic Locking và Queue (Kafka/RabbitMQ) để giảm tải DB.',
        },
        {
          question: 'Bạn nắm vững các cấu trúc dữ liệu và thuật toán (Data Structures & Algorithms) như thế nào? Hãy nêu một bài toán thực tế bạn áp dụng thuật toán để tối ưu độ phức tạp từ O(n^2) xuống O(n log n) hoặc O(1).',
          context_reason: 'VNG nổi tiếng với văn hóa kỹ sư chuộng thuật toán sâu, thi phỏng vấn thường có live-code LeetCode.',
          insider_tip: 'Đưa ra ví dụ dùng Hash Map, Binary Search Tree hoặc Dynamic Programming để giải quyết bài toán tra cứu dữ liệu lớn thời gian thực.',
        },
        {
          question: 'Giá trị cốt lõi của VNG là "Embrace Challenges" (Đón nhận thách thức) và "Ownership" (Làm chủ sản phẩm). Hãy kể lại một lần bạn chủ động đề xuất tính năng hoặc tự tay cứu vãn một dự án đang gặp rủi ro.',
          context_reason: 'VNG là công ty Product-driven, rất ghét tư duy làm thuê thụ động (chỉ đâu đánh đó).',
          insider_tip: 'Dùng mô hình STAR kể về việc bạn phát hiện điểm đau (Pain-point) của người dùng, tự làm POC và thuyết phục team áp dụng thành công.',
        },
        {
          question: 'Khi thiết kế một microservice mới, bạn làm thế nào để đảm bảo tính nhất quán dữ liệu cuối cùng (Eventual Consistency) giữa các dịch vụ?',
          context_reason: 'Hệ sinh thái ZaloPay / VNG Cloud sử dụng hàng trăm microservices giao tiếp qua lại phức tạp.',
          insider_tip: 'Đề cập đến mô hình Saga Pattern, Outbox Pattern, và việc xử lý Retry / Dead Letter Queue (DLQ) khi message bị lỗi.',
        },
        {
          question: 'Trong môi trường nhịp độ nhanh (Fast-paced), làm thế nào bạn cân bằng giữa việc release tính năng nhanh cho kịp thị trường và việc đảm bảo chất lượng code (Clean Code / Unit Test)?',
          context_reason: 'Sản phẩm công nghệ B2C cạnh tranh từng ngày, nhưng nếu code ẩu thì hệ thống sẽ sụp đổ khi scale tải.',
          insider_tip: 'Nói về chiến lược MVP (Minimum Viable Product), viết unit test cho các logic cốt lõi nhất, và lên kế hoạch refactor định kỳ sau release.',
        },
      ]
    } else if (company.slug === 'shopee') {
      contextName = 'Thương mại điện tử Hyper Fast-Paced & Mega Sale Traffic'
      questions = [
        {
          question: 'Trong các mùa Mega Sale (9/9, 11/11), lượng truy cập và đặt hàng tăng gấp hàng chục lần ngày thường. Bạn thiết kế cơ chế chống quá tải và chống mua hàng gian lận (Anti-fraud / Rate Limiting) thế nào?',
          context_reason: 'Shopee là sàn TMĐT số 1 Đông Nam Á, bài toán xử lý flash sale và chống bot săn mã giảm giá là tối quan trọng.',
          insider_tip: 'Trình bày giải thuật Token Bucket / Leaky Bucket cho Rate Limiting, dùng Redis in-memory cache và cơ chế tự động chặn IP bất thường.',
        },
        {
          question: 'Shopee đề cao tư duy "Data-driven" (Mọi quyết định dựa trên số liệu). Khi một chỉ số nghiệp vụ (như Conversion Rate hoặc Order Completion) đột ngột giảm, quy trình phân tích và tìm nguyên nhân của bạn là gì?',
          context_reason: 'Tại Shopee, từ Dev đến BA/PM đều phải hiểu chỉ số kinh doanh và biết cách đọc log/metrics.',
          insider_tip: 'Trình bày theo phễu (Funnel Analysis): kiểm tra lỗi kỹ thuật (API latency, 5xx errors), kiểm tra cổng thanh toán, sau đó mới đến yếu tố thị trường/UX.',
        },
        {
          question: 'Văn hóa Shopee là "We Run" (Hành động quyết liệt và tốc độ). Bạn làm gì khi phải làm việc dưới áp lực thời gian cực gấp và cường độ cao liên tục trong nhiều tuần?',
          context_reason: 'Môi trường E-commerce cực kỳ cạnh tranh và nhịp độ nhanh nhất trong các ngành công nghệ.',
          insider_tip: 'Thể hiện khả năng quản lý năng lượng bản thân, sắp xếp độ ưu tiên (Eisenhower Matrix) và tinh thần tập trung cao độ vào mục tiêu chung.',
        },
        {
          question: 'Làm thế nào để xử lý bài toán trừ tồn kho (Inventory Deduction) chính xác trong Flash Sale mà không bị tình trạng bán vượt quá số lượng thật (Overselling)?',
          context_reason: 'Đây là bài toán kinh điển nhất khi ứng tuyển vào các công ty E-commerce quy mô lớn.',
          insider_tip: 'Giải thích việc dùng Redis atomic decrement (INCRBY/DECRBY) hoặc Optimistic Locking trong cơ sở dữ liệu kết hợp với hàng đợi message.',
        },
        {
          question: 'Shopee làm việc đa quốc gia (Cross-border) với các team tại Singapore, Trung Quốc. Bạn giao tiếp và làm việc nhóm thế nào trong môi trường đa văn hóa bằng tiếng Anh?',
          context_reason: 'Quy trình và tài liệu kỹ thuật tại Shopee hoàn toàn bằng tiếng Anh, giao tiếp liên tục qua Lark/Email.',
          insider_tip: 'Nhấn mạnh sự rõ ràng, ngắn gọn, tôn trọng khác biệt văn hóa và kỹ năng viết tài liệu kỹ thuật (Tech Spec) rành mạch bằng tiếng Anh.',
        },
      ]
    } else if (company.slug === 'momo') {
      contextName = 'Fintech Super App & An toàn giao dịch tài chính tuyệt đối'
      questions = [
        {
          question: 'Trong các giao dịch tài chính (Chuyển tiền, Thanh toán), tính nguyên tử (Atomicity - ACID) và tính chính xác là tuyệt đối. Bạn xử lý thế nào khi giao dịch bị ngắt kết nối mạng giữa chừng (Network Timeout)?',
          context_reason: 'MoMo xử lý hàng tỷ giao dịch tiền thật. Một lỗi double-spending hay mất tiền sẽ hủy hoại uy tín công ty.',
          insider_tip: 'Trình bày cơ chế Idempotency Key (Khóa chống lặp giao dịch), Two-Phase Commit hoặc đối soát tự động (Reconciliation Service).',
        },
        {
          question: 'Hệ sinh thái MoMo kết nối với hàng nghìn đối tác (Ngân hàng, Thương mại, Mini App). Bạn thiết kế API Gateway và cơ chế bảo mật (API Security / Encryption) thế nào khi giao tiếp với đối tác bên ngoài?',
          context_reason: 'Tuân thủ tiêu chuẩn bảo mật quốc tế PCI DSS và quy định của Ngân hàng Nhà nước Việt Nam là bắt buộc.',
          insider_tip: 'Đề cập đến chuẩn OAuth2 / JWT, mã hóa dữ liệu nhạy cảm (AES-256 / RSA), chữ ký số (Digital Signature) và mTLS giữa các hệ thống.',
        },
        {
          question: 'Mở rộng tính năng trên Super App đòi hỏi kiến trúc Micro-frontend hoặc Mini App mượt mà. Bạn tối ưu dung lượng và tốc độ khởi động ứng dụng trên thiết bị di động ra sao?',
          context_reason: 'App MoMo chứa hàng trăm dịch vụ bên trong, cần tối ưu để không bị nặng máy người dùng.',
          insider_tip: 'Nói về kỹ thuật Lazy Loading, Dynamic Module Parsing, tối ưu hóa bundle size và quản lý bộ nhớ trên iOS/Android/React Native.',
        },
        {
          question: 'Văn hóa MoMo là "User First" (Khách hàng là trọng tâm) và "Innovation" (Đổi mới sáng tạo). Bạn đã từng đơn giản hóa một quy trình kỹ thuật phức tạp thành một trải nghiệm dễ dùng cho người dùng cuối chưa?',
          context_reason: 'MoMo thành công nhờ biến các nghiệp vụ tài chính khô khan phức tạp thành giao diện thân thiện, dễ dùng chỉ với vài cú chạm.',
          insider_tip: 'Kể về việc giảm số bước thao tác của người dùng, tối ưu luồng nhập liệu hoặc cải thiện tốc độ phản hồi UI từ 3 giây xuống dưới 500ms.',
        },
        {
          question: 'Bạn hiểu biết thế nào về các rủi ro gian lận tài chính (Fraud Detection) hoặc trục lợi khuyến mãi (Promo Abuse) trong các ứng dụng ví điện tử? Làm sao để hệ thống nhận diện và ngăn chặn tự động?',
          context_reason: 'Các chiến dịch Lắc Xì / Lì Xì Tết của MoMo luôn là mục tiêu tấn công của các hội nhóm cheat/hack khuyến mãi.',
          insider_tip: 'Đề cập đến việc phân tích hành vi người dùng theo thời gian thực (Rule-based Engine hoặc ML Model), nhận diện Device Fingerprint và giới hạn theo tài khoản/IP/thiết bị.',
        },
      ]
    }
  }

  return {
    company_slug: targetSlug,
    tailoring,
    secrets,
    interview: {
      context_name: contextName,
      questions,
    },
  }
}
