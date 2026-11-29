import type { Course, LessonPage } from "../types/course";
// Authored teaching content for the introductory AI lesson; not generated output.
export function addLessonDepth(courses: Course[]) {
  const lesson = courses.find((c) => c.id === "ai")?.lessons[0];
  if (!lesson) return;
  lesson.objective =
    "Phân biệt quy tắc lập trình sẵn với mô hình học từ ví dụ, và xác định khi nào cần kiểm tra dự đoán của AI.";
  lesson.minutes = 8;
  const pages: Pick<
    LessonPage,
    "body" | "example" | "selfCheck" | "commonMistake"
  >[] = [
    {
      body: "Điều gì phân biệt một phần mềm tự động thông thường với một hệ thống trí tuệ nhân tạo thực thụ?\n\n**Trí tuệ nhân tạo (AI)** là lĩnh vực xây dựng hệ thống giải quyết các bài toán phức tạp như nhận diện hình ảnh hay xử lý ngôn ngữ. Nhưng chìa khóa nằm ở **Học máy (Machine Learning)**: thay vì lập trình viên phải tự tay viết từng dòng _quy tắc cứng_, hệ thống sẽ tự tìm ra quy luật ẩn từ hàng ngàn ví dụ thực tế.\n\nNói cách khác: phần mềm truyền thống nghe theo mệnh lệnh, còn AI học cách **nhận diện mẫu hình**.",
      example: {
        scenario:
          "Một bộ lọc đánh dấu thư là rác nếu tiêu đề chứa đúng từ “trúng thưởng”. Bộ lọc khác được huấn luyện bằng nhiều thư đã gắn nhãn rác hoặc không rác.",
        explanation:
          "Bộ lọc thứ nhất chạy theo một quy tắc có sẵn. Bộ lọc thứ hai học quan hệ giữa đặc điểm của thư và nhãn từ dữ liệu, rồi dùng quan hệ đó để dự đoán thư mới. Cả hai đều tự động, nhưng chỉ mô tả thứ hai cho thấy có học máy.",
      },
      selfCheck: {
        question:
          "Ứng dụng báo thức reo đúng 7 giờ mỗi ngày. Chỉ dựa vào thông tin này, bạn có thể kết luận nó dùng học máy không? Vì sao?",
        hint: "Tìm bằng chứng hệ thống đã học từ dữ liệu, thay vì chỉ thực hiện một lịch đặt sẵn.",
        answer:
          "Không. Reo theo giờ đã đặt có thể được thực hiện bằng quy tắc đơn giản. Ta chưa có thông tin về dữ liệu huấn luyện hoặc một mô hình học từ ví dụ. Tự động hóa không đủ để kết luận có học máy.",
      },
      commonMistake:
        "Không đồng nhất “tự động” với “học máy”. Một điều kiện nếu–thì hoặc lịch hẹn cũng có thể tự động chạy mà không học từ dữ liệu.",
    },
    {
      body: "Nếu một học sinh đạt điểm 10 khi thi lại đề cũ, liệu bạn có chắc học sinh đó sẽ giải được đề mới?\n\nTrong **học máy có giám sát**, mô hình được huấn luyện bằng các ví dụ đi kèm nhãn kết quả mẫu. Nó tự điều chỉnh các tham số nội bộ để giảm thiểu sai số. Nhưng điểm cao trên tập dữ liệu cũ chưa chứng minh được năng lực thực tế.\n\nĐể biết mô hình có thực sự hiểu bài hay không, ta bắt buộc phải đánh giá nó trên **tập kiểm thử độc lập** — những dữ liệu hoàn toàn mới mà nó chưa từng thấy qua.",
      example: {
        scenario:
          "Bạn huấn luyện bộ phân loại mèo và chó. Trong ảnh huấn luyện, tất cả mèo nằm trên ghế, còn tất cả chó đứng ngoài sân.",
        explanation:
          "Mô hình có thể dựa vào nền ghế hoặc sân thay vì đặc điểm con vật. Hãy thử bằng ảnh mới, trong đó có mèo ngoài sân và chó trên ghế. Nếu kết quả giảm mạnh, cần xem lại dữ liệu và cách mô hình học; không thể chỉ dựa vào điểm trên tập huấn luyện.",
      },
      selfCheck: {
        question:
          "Mô hình nhận diện trái cây chỉ được huấn luyện bằng ảnh chụp đủ sáng. Nó có thể gặp vấn đề gì khi dùng ban đêm, và bạn sẽ kiểm tra thế nào?",
        hint: "So sánh điều kiện của dữ liệu huấn luyện và điều kiện sử dụng.",
        answer:
          "Mô hình có thể dự đoán kém hơn vì ánh sáng khác làm thay đổi đặc điểm đầu vào. Hãy đánh giá bằng ảnh ban đêm chưa được dùng để huấn luyện, rồi phân tích lỗi. Điểm tốt trên ảnh ban ngày không chứng minh nó hoạt động tốt trong mọi điều kiện.",
      },
      commonMistake:
        "“Dự đoán đúng nhiều ví dụ” không có nghĩa mô hình hiểu như con người hoặc sẽ đúng trong mọi hoàn cảnh. Phạm vi dữ liệu và điều kiện sử dụng đều ảnh hưởng kết quả.",
    },
    {
      body: "Tại sao một câu trả lời AI nghe rất mượt mà vẫn có thể chứa sai lệch chết người?\n\nĐể đánh giá đúng một hệ thống AI trong thực tế, hãy luôn bóc tách 3 thành phần cốt lõi: **dữ liệu đầu vào**, **nhiệm vụ mô hình xử lý**, và **cơ chế kiểm chứng đầu ra**.\n\nĐộ tin cậy của AI không phải con số tuyệt đối. Với ứng dụng giải trí nhẹ nhàng, sai sót có thể bỏ qua; nhưng với các văn bản y tế hay hợp đồng pháp lý, việc **kiểm tra chéo từ chuyên gia** là ranh giới an toàn không thể thiếu.",
      example: {
        scenario:
          "Bạn dùng công cụ dịch để chuyển một hướng dẫn sử dụng máy sang tiếng Việt. Bản dịch trôi chảy nhưng câu về việc ngắt nguồn trước khi vệ sinh bị đảo nghĩa.",
        explanation:
          "Đầu vào là hướng dẫn gốc; nhiệm vụ là giữ đúng nghĩa khi chuyển ngôn ngữ. Sự trôi chảy chỉ phản ánh một mặt chất lượng. Cần đối chiếu những câu quyết định hành động, đặc biệt phủ định và điều kiện, với văn bản gốc hoặc người có chuyên môn.",
      },
      selfCheck: {
        question:
          "Ứng dụng gợi ý một video và công cụ dịch một điều khoản hợp đồng đều dùng AI. Bạn có nên kiểm tra hai đầu ra với cùng mức độ không?",
        hint: "Xét hậu quả nếu dự đoán sai, chứ không chỉ xét việc có dùng AI hay không.",
        answer:
          "Không nhất thiết. Với video, bạn có thể xem thử và bỏ qua nếu không phù hợp. Với điều khoản hợp đồng, sai nghĩa có thể ảnh hưởng quyết định quan trọng nên cần đối chiếu nguồn và nhờ người có chuyên môn khi cần. Mức kiểm tra phụ thuộc nhiệm vụ và hậu quả.",
      },
      commonMistake:
        "Không dùng một tiêu chí duy nhất cho mọi AI. “Nghe tự nhiên” có thể hữu ích khi chọn giọng đọc, nhưng không đủ để xác nhận một bản dịch đúng nghĩa.",
    },
  ];
  lesson.pages = lesson.pages.map((p: LessonPage, i: number) => ({ ...p, ...pages[i] }));
  lesson.quiz = {
    question:
      "Bộ lọc A chặn thư theo danh sách từ cố định. Bộ lọc B học từ thư đã gắn nhãn và được thử trên thư mới. Nhận định nào có cơ sở nhất?",
    choices: [
      "Cả hai đều học máy vì đều chạy tự động.",
      "B có học máy; việc thử trên thư mới giúp đánh giá khả năng áp dụng ngoài dữ liệu huấn luyện.",
      "A có học máy vì danh sách từ là dữ liệu.",
      "B sẽ luôn đúng vì đã được huấn luyện.",
    ],
    answer: 1,
    why: "A dùng quy tắc cố định; mô tả của B có quá trình học từ ví dụ. Kiểm tra trên thư mới giúp đánh giá khả năng áp dụng, nhưng không bảo đảm mọi dự đoán tương lai đều đúng.",
  };

  // Curated 1-Sentence & Takeaways data (Proofread 2x for simple, accessible Vietnamese)
  const depthData: Record<
    string,
    { oneSentence: string; takeaways: string[] }[]
  > = {
    mind: [
      {
        oneSentence:
          "Não bộ luôn tìm quy luật và phân bổ chú ý có hạn; tập trung vào một việc giúp bạn học sâu và bền sức hơn.",
        takeaways: [
          "Bộ não là cỗ máy dự đoán: nó luôn so khớp dữ liệu mới với ký ức cũ.",
          "Làm nhiều việc cùng lúc (multitasking) chỉ khiến não mệt mỏi và giảm chất lượng tư duy.",
          "Bí quyết học hiệu quả: chia nhỏ kiến thức thành từng phần ngắn 5–10 phút và tự kiểm tra đều đặn.",
        ],
      },
      {
        oneSentence:
          "Muốn xây dựng thói quen mới bền vững, hãy bắt đầu từ một hành động nhỏ đến mức không thể lười, rồi gắn chặt vào một thói quen cũ sẵn có.",
        takeaways: [
          "Vòng lặp thói quen: Tín hiệu nhắc nhở → Hành động thực hiện → Phần thưởng thỏa mãn.",
          "Hành động cực nhỏ (như đọc 2 trang sách) giúp bạn dễ dàng vượt qua sức ỳ ban đầu.",
          "Công thức gắn thói quen: 'Sau khi làm việc A (đã quen), mình sẽ làm việc B (thói quen mới)'.",
        ],
      },
      {
        oneSentence:
          "Cảm xúc không phải kẻ thù cần tiêu diệt mà là tín hiệu cảnh báo của cơ thể; gọi đúng tên cảm xúc là bước đầu tiên để làm chủ chính mình.",
        takeaways: [
          "Mỗi cảm xúc (lo lắng, giận dữ, háo hức) đều mang một thông điệp sinh học cần bạn lắng nghe.",
          "Đặt tên chính xác cho cảm xúc giúp vỏ não lấy lại quyền kiểm soát từ hạch hạnh nhân hoảng loạn.",
          "Tạo khoảng dừng 5 giây và hít thở sâu trước khi phản ứng sẽ giúp bạn đưa ra quyết định sáng suốt.",
        ],
      },
    ],
    money: [
      {
        oneSentence:
          "Đừng đợi có nhiều tiền mới quản lý, mà hãy quản lý tiền thật tốt để dòng tiền đưa bạn đến sự tự do và bình an.",
        takeaways: [
          "Biết rõ mỗi đồng tiền đi đâu quan trọng hơn việc chỉ chăm chăm cố kiếm thêm mà không kiểm soát.",
          "Chia tiền thành 3 nhóm rõ ràng: Chi tiêu thiết yếu (50%), Phát triển bản thân (30%), và Quỹ tương lai (20%).",
          "Ghi chép chi tiêu liên tục 7 ngày để nhìn ra những khoản rò rỉ vô ích trong đời sống.",
        ],
      },
      {
        oneSentence:
          "Quỹ khẩn cấp không giúp bạn giàu lên, nhưng nó giữ cho bạn không bao giờ rơi vào cảnh túng quẫn hay vay nợ khi biến cố ập đến.",
        takeaways: [
          "Quỹ dự phòng cần tương đương 3 đến 6 tháng chi phí sinh hoạt tối thiểu của bạn.",
          "Tiền dự phòng phải gửi ở nơi cực kỳ an toàn và dễ rút bất cứ lúc nào khi cần kíp.",
          "Tích lũy đều đặn mỗi tháng một khoản nhỏ sẽ bền vững hơn nhiều so với thỉnh thoảng mới để dành một cục lớn.",
        ],
      },
      {
        oneSentence:
          "Nếu bạn tiến bộ thêm 1% mỗi ngày, sau một năm bạn sẽ giỏi hơn gấp 37 lần — tích lũy nhỏ tạo nên khác biệt phi thường.",
        takeaways: [
          "Lãi kép là phép màu sinh lời: tiền lãi sinh ra từ vốn gốc lại tiếp tục đẻ ra thêm tiền lãi mới.",
          "Thời gian là người bạn mạnh nhất: bạn càng bắt đầu sớm, tài sản và tri thức càng bùng nổ theo cấp số nhân.",
          "Nguyên tắc sống còn: Đừng bao giờ ngắt quãng chuỗi sinh lời khi nó đang âm thầm tích lũy.",
        ],
      },
    ],
    ai: [
      {
        oneSentence:
          "AI không có ý thức như con người; nó là cỗ máy khổng lồ tự tìm ra quy luật từ hàng triệu ví dụ mẫu để suy đoán kết quả tiếp theo.",
        takeaways: [
          "Phần mềm truyền thống làm theo lệnh lập trình sẵn; AI tự học các mẫu hình từ dữ liệu thực tế.",
          "Đầu ra của AI dựa trên xác suất thống kê: câu trả lời trôi chảy chưa chắc đã là sự thật tuyệt đối.",
          "Đánh giá một hệ thống AI qua 3 yếu tố: Dữ liệu đầu vào, Nhiệm vụ xử lý, và Cơ chế kiểm chứng của con người.",
        ],
      },
      {
        oneSentence:
          "AI có thể nói rất tự tin ngay cả khi đang bịa đặt — hãy xem AI là người trợ lý tập sự chứ đừng xem là trọng tài tối cao.",
        takeaways: [
          "Hiện tượng ảo giác (Hallucination) xảy ra khi AI cố gắng ghép nối các từ ngữ nghe hợp lý nhưng thiếu căn cứ.",
          "Luôn yêu cầu AI trích dẫn nguồn hoặc kiểm tra chéo các thông tin quan trọng trên những nguồn uy tín.",
          "Với các quyết định y tế, pháp lý hay tài chính, sự thẩm định của chuyên gia là ranh giới bắt buộc.",
        ],
      },
      {
        oneSentence:
          "Chất lượng câu trả lời của AI phản ánh chính xác độ rõ ràng và bối cảnh bạn cung cấp trong câu lệnh.",
        takeaways: [
          "Công thức ra lệnh chuẩn: Xác định rõ Vai trò của AI, Nhiệm vụ cụ thể, và Định dạng kết quả mong muốn.",
          "Đưa ra các ví dụ mẫu cụ thể giúp AI hiểu chính xác gu thẩm mỹ và văn phong bạn cần.",
          "Đối thoại và tinh chỉnh từng bước thay vì trông đợi một câu lệnh duy nhất giải quyết tất cả.",
        ],
      },
    ],
    "tran-mong": [
      {
        oneSentence:
          "Trước đạo quân bách chiến bách thắng của thế giới, nhà Trần dùng kế 'Vườn không nhà trống' để triệt tiêu sở trường đánh nhanh của giặc.",
        takeaways: [
          "Kỵ binh Mông Cổ cực kỳ hung hãn nhưng phụ thuộc hoàn toàn vào cướp bóc lương thực tại chỗ.",
          "Rút lui chiến lược khỏi Thăng Long, giấu sạch lương thảo biến sức mạnh quân thù thành gánh nặng đói khát.",
          "Mở trận phản công quyết định ở Đông Bộ Đầu, quét sạch quân giặc khỏi bờ cõi chỉ trong 10 ngày.",
        ],
      },
      {
        oneSentence:
          "Sức mạnh lớn nhất của Đại Việt kết tinh từ ý chí 'Trăm họ cùng một lòng' của toàn thể nhân dân trước họa xâm lăng.",
        takeaways: [
          "Hịch tướng sĩ của Trần Quốc Tuấn khơi dậy sâu sắc lòng tự tôn và trách nhiệm non sông của tướng sĩ.",
          "Hội nghị Diên Hồng tập hợp các bậc bô lão cả nước cùng đồng thanh hô vang một tiếng 'ĐÁNH!' rung chuyển trời đất.",
          "Đoàn kết toàn dân tộc là bức tường thành kiên cố nhất đánh bại 50 vạn quân xâm lược tinh nhuệ.",
        ],
      },
      {
        oneSentence:
          "Dựa vào dòng chảy thủy triều để cắm cọc gỗ, biến địa hình sông nước Đại Việt thành mồ chôn toàn bộ thủy quân viễn chinh phương Bắc.",
        takeaways: [
          "Tính toán chính xác chu kỳ con nước thủy triều để bố trí bãi cọc nhọn bọc sắt ngầm dưới đáy sông Bạch Đằng.",
          "Dùng thuyền nhẹ nhử hạm đội thuyền chiến khổng lồ của Ô Mã Nhi tiến sâu vào trận địa lúc triều dâng.",
          "Khi nước rút nhanh, cọc nhô lên xé toạc đáy thuyền; quân mai phục hai bên bờ đồng loạt tổng phản công toàn thắng.",
        ],
      },
    ],
    "ielts-sat": [
      {
        oneSentence:
          "Nhận diện bẫy ngụy biện logic giúp bạn vừa phá tan các câu hỏi bẫy trong Reading, vừa xây dựng bài luận Writing chặt chẽ và thuyết phục.",
        takeaways: [
          "Fallacious: Lập luận sai lầm về mặt logic dù câu chữ bên ngoài nghe có vẻ rất xuôi tai.",
          "Equivocal: Dùng từ ngữ mập mờ, nước đôi nhằm đánh lạc hướng hoặc thoái thác trách nhiệm.",
          "Ứng dụng: Nhận diện luận điểm bị bóp méo trong các câu hỏi True/False/Not Given của IELTS và SAT.",
        ],
      },
    ],
    space: [
      {
        oneSentence:
          "Trái Đất chỉ là một hạt bụi nhỏ trong Hệ Mặt Trời, và nhìn sâu vào vũ trụ bao la thực chất là nhìn ngược về quá khứ triệu năm trước.",
        takeaways: [
          "Vũ trụ rộng lớn vô cùng: con người phải dùng 'Năm ánh sáng' (quãng đường ánh sáng đi trong 1 năm ~ 9.460 tỷ km) để đo khoảng cách.",
          "Ánh sáng từ những vì sao xa xôi mất hàng triệu năm mới đến mắt ta, nên ta luôn ngắm nhìn chúng ở thì quá khứ.",
          "Càng hiểu về sự bao la của các thiên hà, ta càng trân trọng và bảo vệ sự sống quý giá trên hành tinh xanh.",
        ],
      },
    ],
    english: [
      {
        oneSentence:
          "Chỉ cần 3 mẫu câu hỏi thăm tự nhiên kết hợp nụ cười tự tin, bạn đã có thể bắt đầu một cuộc trò chuyện cởi mở với bất kỳ người bản xứ nào.",
        takeaways: [
          "Thay vì 'How are you?' khô cứng, hãy dùng 'How’s it going?' hoặc 'How have you been?' như người bản xứ.",
          "Bí quyết giữ nhịp đối thoại: Trả lời ngắn gọn rồi hỏi ngược lại 'How about you?' (Còn bạn thì sao?).",
          "Sự tự tin và thái độ cởi mở quan trọng hơn rất nhiều việc bạn phải dùng những cấu trúc ngữ pháp phức tạp.",
        ],
      },
    ],
  };

  // Gán depthData vào từng lesson của course
  courses.forEach((c) => {
    const list = depthData[c.id];
    if (list) {
      list.forEach((item, idx) => {
        if (c.lessons[idx]) {
          c.lessons[idx].oneSentence = item.oneSentence;
          c.lessons[idx].takeaways = item.takeaways;
        }
      });
    }
  });
}
