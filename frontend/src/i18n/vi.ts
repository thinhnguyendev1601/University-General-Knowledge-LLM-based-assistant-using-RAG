/**
 * Vietnamese dictionary: the source of truth for keys.
 * en.ts is typed against `Dictionary`, so a missing or extra key fails
 * the typecheck. Placeholders use {name}; keep them identical in every language.
 */
export const vi = {
  app: {
    name: 'Trợ lý Học vụ IU',
    fullName: 'Trường Đại học Quốc tế – ĐHQG-HCM',
    scopeTag: 'VNU-HCM',
    documentTitle: 'Trợ lý Học vụ IU — Trường Đại học Quốc tế, ĐHQG-HCM',
  },
  common: {
    retry: 'Thử lại',
    cancel: 'Hủy',
    close: 'Đóng',
    save: 'Lưu',
    loading: 'Đang tải...',
    refresh: 'Tải lại',
    rename: 'Đổi tên',
    delete: 'Xoá',
    all: 'Tất cả',
    empty: '—',
  },
  prefs: {
    language: 'Ngôn ngữ',
    languageVi: 'Tiếng Việt',
    languageEn: 'English',
    toDark: 'Chuyển sang chế độ tối',
    toLight: 'Chuyển sang chế độ sáng',
  },
  header: {
    navLabel: 'Điều hướng chính',
    openSidebar: 'Mở danh sách hội thoại',
    closeSidebar: 'Thu gọn danh sách hội thoại',
    manageDocuments: 'Quản lý tài liệu',
    workspace: 'Hỏi đáp',
    login: 'Đăng nhập',
    logout: 'Đăng xuất',
    loggingOut: 'Đang đăng xuất...',
    logoutError: 'Chưa đăng xuất được. Vui lòng thử lại.',
    role: { admin: 'Quản trị viên', user: 'Người dùng' },
  },
  auth: {
    navLabel: 'Tài khoản',
    links: { login: 'Đăng nhập', register: 'Đăng ký' },
    checkingSession: 'Đang kiểm tra phiên đăng nhập...',
    sessionCheckFailed: 'Không thể kiểm tra phiên đăng nhập. Vui lòng thử lại.',
    intro: {
      label: 'Giới thiệu trợ lý',
      headline:
        'Câu trả lời có dẫn nguồn về quy chế học vụ của Trường Đại học Quốc tế – ĐHQG-HCM',
      lead: 'Hỏi về quy chế của IU, quy định của ĐHQG-HCM, thông tư của Bộ GD&ĐT và sổ tay sinh viên. Mỗi câu trả lời đều trích dẫn tài liệu gốc.',
      pointCitations:
        'Trích đúng đoạn văn bản và tài liệu mà câu trả lời dựa vào',
      pointScope:
        'Bao gồm quy chế của IU và các văn bản ĐHQG-HCM, Bộ GD&ĐT liên quan đã được lập chỉ mục',
      pointRefusal:
        'Từ chối trả lời khi không có tài liệu nào hỗ trợ, thay vì đoán',
      policy: 'Tài khoản dùng email trường có đuôi @university.edu.vn.',
    },
    loginForm: {
      title: 'Đăng nhập',
      description: 'Sử dụng tài khoản với email @university.edu.vn.',
      email: 'Email',
      password: 'Mật khẩu',
      showPassword: 'Hiện mật khẩu',
      hidePassword: 'Ẩn mật khẩu',
      forgot: 'Quên mật khẩu?',
      submit: 'Đăng nhập',
      submitting: 'Đang đăng nhập...',
      failed: 'Không thể đăng nhập. Vui lòng thử lại.',
    },
    registerForm: {
      title: 'Đăng ký tài khoản',
      description:
        'Dùng email @university.edu.vn để đăng ký và đăng nhập ngay. Mật khẩu từ 15 đến 128 ký tự.',
      name: 'Họ tên',
      email: 'Email trường',
      password: 'Mật khẩu',
      confirm: 'Xác nhận mật khẩu',
      submit: 'Tạo tài khoản',
      submitting: 'Đang đăng ký...',
      failed: 'Không thể đăng ký. Vui lòng thử lại.',
    },
    forgotForm: {
      title: 'Quên mật khẩu',
      description: 'Nhập email @university.edu.vn đã dùng để đăng ký.',
      email: 'Email trường',
      submit: 'Gửi yêu cầu',
      submitting: 'Đang gửi...',
      failed: 'Chưa gửi được yêu cầu. Vui lòng thử lại.',
    },
    resetForm: {
      title: 'Đặt lại mật khẩu',
      description: 'Liên kết có thời hạn và chỉ sử dụng được một lần.',
      password: 'Mật khẩu mới',
      confirm: 'Xác nhận mật khẩu',
      submit: 'Đổi mật khẩu',
      submitting: 'Đang cập nhật...',
      missingToken:
        'Liên kết thiếu mã đặt lại mật khẩu. Vui lòng mở liên kết trong email hoặc gửi lại yêu cầu quên mật khẩu.',
      failed: 'Không thể xử lý liên kết. Vui lòng thử lại.',
    },
    demo: {
      label: 'Thông tin tài khoản demo',
      toggleShow: 'Hiện tài khoản demo (chỉ để test)',
      toggleHide: 'Ẩn tài khoản demo',
      admin: 'Demo Admin',
      user: 'Demo User',
    },
  },
  validation: {
    emailRequired: 'Vui lòng nhập email',
    emailTooLong: 'Email quá dài',
    emailInvalid: 'Email không hợp lệ',
    emailDomain: 'Vui lòng sử dụng email trường có đuôi @university.edu.vn',
    passwordRequired: 'Vui lòng nhập mật khẩu',
    passwordTooLong: 'Mật khẩu quá dài',
    passwordTooShort: 'Mật khẩu phải có ít nhất 15 ký tự',
    passwordMax: 'Mật khẩu tối đa 128 ký tự',
    nameRequired: 'Vui lòng nhập họ tên',
    nameTooLong: 'Họ tên quá dài',
    confirmMismatch: 'Mật khẩu xác nhận không khớp',
  },
  // Server and client messages that are Vietnamese-only at the source.
  // The display layer swaps them by exact match; unknown messages pass through.
  errors: {
    connection: 'Không thể kết nối đến server. Vui lòng thử lại.',
    busy: 'Hệ thống đang bận. Vui lòng thử lại sau.',
    timeout: 'Quá thời gian trả lời. Bạn có thể thử lại câu hỏi này.',
    llmUnavailable:
      'Dịch vụ trả lời tạm thời không khả dụng. Vui lòng thử lại.',
    generationFailed: 'Không thể tạo câu trả lời. Vui lòng thử lại.',
    invalidInput: 'Trường hoặc dữ liệu câu hỏi không hợp lệ',
    httpStatus: 'Lỗi HTTP {status}',
  },
  chat: {
    sidebar: {
      label: 'Lịch sử hội thoại',
      newChat: 'Câu hỏi mới',
      untitled: 'Hội thoại mới',
      empty: 'Chưa có hội thoại nào',
      loading: 'Đang tải lịch sử...',
      refresh: 'Tải lại lịch sử',
      deleteAll: 'Xoá tất cả',
      rename: 'Đổi tên hội thoại {title}',
      delete: 'Xoá hội thoại {title}',
      renameLabel: 'Tên hội thoại',
      renameSave: 'Lưu tên',
      renameSaving: 'Đang lưu...',
      renameFailed: 'Chưa đổi được tên. Vui lòng thử lại.',
      recent: 'Gần đây',
      deleteAllConfirm: 'Xoá tất cả hội thoại?',
      deleteAllYes: 'Xác nhận xoá',
    },
    empty: {
      headline: 'Hỏi về quy chế học vụ và sổ tay của IU – ĐHQG-HCM',
      hint: 'Trợ lý chỉ trả lời từ các tài liệu đã lập chỉ mục và luôn kèm nguồn.',
      badge: 'ĐH Quốc tế · ĐHQG-HCM · Bộ GD&ĐT',
    },
    scope: {
      label: 'Phạm vi tài liệu',
      auto: 'Tự động nhận diện (HCMIU & Quy chế)',
      badge: 'IU',
      groupIndexed: 'Đã lập chỉ mục',
      groupNotIndexed: 'Chưa lập chỉ mục',
      notIndexed: '{name} (chưa lập chỉ mục)',
      loadFailed:
        'Không tải được danh sách trường. Trợ lý vẫn tự nhận diện trường trong câu hỏi.',
    },
    composer: {
      label: 'Nhập tin nhắn',
      placeholder: 'Nhập câu hỏi...',
      send: 'Gửi tin nhắn',
      topics: 'Chủ đề gợi ý',
      hint: 'Nhấn Enter để gửi, Shift+Enter để xuống dòng.',
    },
    topics: {
      academicWarning: {
        label: 'Cảnh báo học vụ',
        question:
          'Ở IU, sinh viên bị cảnh báo học vụ khi nào và hậu quả là gì?',
      },
      creditLimits: {
        label: 'Giới hạn tín chỉ',
        question:
          'Ở IU, mỗi học kỳ sinh viên được đăng ký tối thiểu và tối đa bao nhiêu tín chỉ?',
      },
      scholarships: {
        label: 'Học bổng & Học phí',
        question:
          'Ở IU, điều kiện xét học bổng là gì và quy định về học phí như thế nào?',
      },
      retakeGraduation: {
        label: 'Học lại & Tốt nghiệp',
        question:
          'Ở IU, nếu sinh viên học lại một học phần do không đạt, điểm lần thi nào sẽ là điểm chính thức?',
      },
    },
    messages: {
      loading: 'Đang tải tin nhắn...',
      listLabel: 'Cuộc trò chuyện',
      waiting:
        'Đang tìm trong quy chế và kiểm tra trích dẫn. Thường mất 10–30 giây, lâu hơn khi hệ thống bận.',
      unanswered: 'Chưa trả lời',
      incomplete:
        'Câu hỏi chưa hoàn tất. Bạn có thể thử lại để kiểm tra kết quả.',
      retryIn: 'Thử lại sau {seconds} giây',
      you: 'Bạn',
      assistant: 'Trợ lý',
      viewSources: 'Xem nguồn',
    },
    sources: {
      title: 'Nguồn đã dùng ({count})',
      titleIdle: 'Nguồn tham khảo',
      scopeLabel: 'Phạm vi',
      scopeUser: 'bạn đã chọn',
      scopeDetected: 'tự nhận diện',
      searching:
        'Đang tìm trong tài liệu của IU, ĐHQG-HCM và các văn bản quy chế...',
      idle: 'Đặt câu hỏi để xem tài liệu mà trợ lý dựa vào.',
      page: 'Trang {page}',
      openSource: 'Mở tài liệu gốc',
      quote: 'Trích nguyên văn',
      untitled: 'Tài liệu chưa rõ tên',
      focus: 'Xem nguồn {index}: {title}',
      verifyHint: 'Câu trả lời tóm tắt từ các đoạn trích — luôn đối chiếu quy định quan trọng trong tài liệu gốc.',
    },
    refusal: {
      title: 'Chưa có câu trả lời đáng tin cậy',
      noSources:
        'Không có tài liệu đã lập chỉ mục nào hỗ trợ trả lời câu hỏi này một cách an toàn.',
      reasons: {
        institution_not_covered:
          'Trường được nhắc đến chưa có tài liệu nào được lập chỉ mục, nên trợ lý không thể trả lời đáng tin cậy.',
        low_retrieval_score:
          'Không tìm thấy đoạn tài liệu nào đủ sát với câu hỏi.',
        model_abstained:
          'Các tài liệu tìm được không đủ thông tin để trả lời chắc chắn.',
        unverified_citation:
          'Câu trả lời dự kiến không kiểm chứng được bằng trích dẫn nguyên văn từ tài liệu.',
        invalid_model_output:
          'Mô hình trả về kết quả không hợp lệ. Bạn có thể diễn đạt lại câu hỏi hoặc thử lại.',
        unknown:
          'Không có tài liệu đã lập chỉ mục nào hỗ trợ một câu trả lời an toàn.',
      },
    },
    tabs: {
      label: 'Chế độ xem',
      documents: 'Tài liệu ({count})',
      chat: 'Trò chuyện',
    },
  },
  admin: {
    title: 'Quản lý tài liệu',
    subtitle: 'Tìm kiếm và chỉnh sửa metadata của tài liệu trong kho quy chế.',
    scopeNote:
      'Phiên bản này chỉ cập nhật metadata, trạng thái và nhật ký kiểm toán. Việc tải tệp mới và lập chỉ mục lại chưa được hỗ trợ, và chỉnh sửa ở đây chưa thay đổi nguồn trích dẫn hiển thị trong câu trả lời.',
    filters: {
      search: 'Tìm kiếm',
      searchPlaceholder: 'Tiêu đề, mã tài liệu hoặc đơn vị ban hành',
      institution: 'Trường',
      corpusRole: 'Vai trò trong kho',
      docStatus: 'Tình trạng',
      docType: 'Loại văn bản (khớp chính xác)',
      reset: 'Xoá bộ lọc',
      docTypePlaceholder: 'vd: regulation, handbook, circular',
    },
    columns: {
      title: 'Tiêu đề',
      docId: 'Mã tài liệu',
      institution: 'Trường',
      corpusRole: 'Vai trò',
      docStatus: 'Tình trạng',
      lang: 'Ngôn ngữ',
      updatedAt: 'Cập nhật',
      action: 'Thao tác',
      edit: 'Chi tiết',
    },
    corpusRole: {
      indexed: 'Đã lập chỉ mục',
      holdout: 'Dành riêng để đánh giá',
      excluded: 'Loại khỏi kho',
    },
    docStatus: {
      current: 'Đang hiệu lực',
      superseded: 'Đã bị thay thế',
      unknown: 'Chưa xác định',
    },
    list: {
      loading: 'Đang tải danh sách tài liệu...',
      empty: 'Không có tài liệu phù hợp với bộ lọc.',
      loadFailed: 'Không tải được danh sách tài liệu.',
    },
    pagination: {
      label: 'Phân trang',
      previous: 'Trang trước',
      next: 'Trang sau',
      range: 'Hiển thị {from}–{to} trên {total}',
    },
    detail: {
      select: 'Chọn một tài liệu để xem chi tiết.',
      systemFields: 'Thông tin hệ thống (chỉ đọc)',
      editableFields: 'Metadata có thể chỉnh sửa',
      save: 'Lưu thay đổi',
      saving: 'Đang lưu...',
      saved: 'Đã lưu thay đổi.',
      unchanged: 'Chưa có thay đổi nào.',
      saveFailed: 'Chưa lưu được. Vui lòng thử lại.',
      loadFailed: 'Không tải được tài liệu này.',
    },
    fields: {
      id: 'ID',
      docId: 'Mã tài liệu',
      lang: 'Ngôn ngữ',
      corpusRole: 'Vai trò trong kho',
      versionGroup: 'Nhóm phiên bản',
      createdAt: 'Tạo lúc',
      updatedAt: 'Cập nhật lúc',
      title: 'Tiêu đề',
      publisher: 'Đơn vị ban hành',
      institutionId: 'Trường',
      docType: 'Loại văn bản',
      sourceUrl: 'Đường dẫn nguồn',
      publicationDate: 'Ngày ban hành',
      effectiveDate: 'Ngày hiệu lực',
      docStatus: 'Tình trạng',
      notes: 'Ghi chú',
    },
    versions: {
      title: 'Lịch sử phiên bản',
      empty: 'Chưa có phiên bản nào.',
      loadFailed: 'Không tải được lịch sử phiên bản.',
      version: 'Phiên bản',
      origin: 'Nguồn gốc',
      processing: 'Xử lý',
      format: 'Định dạng',
      pages: 'Số trang',
      sha256Raw: 'SHA-256 (tệp gốc)',
      sha256Text: 'SHA-256 (văn bản)',
      createdAt: 'Tạo lúc',
      originValues: { manifest: 'Nhập từ manifest', upload: 'Tải lên' },
      processingValues: {
        uploaded: 'Đã tải lên',
        processing: 'Đang xử lý',
        ready: 'Sẵn sàng',
        failed: 'Lỗi',
      },
    },
    validation: {
      required: 'Không được để trống',
      max: 'Tối đa {max} ký tự',
      url: 'Đường dẫn phải bắt đầu bằng http:// hoặc https:// và không chứa thông tin đăng nhập',
    },
  },
}

export type Dictionary = typeof vi
