export type TopicChapter = {
  slug: string;
  number: string;
  part: "I" | "II" | "III";
  partTitle: string;
  title: string;
  enTitle: string;
  tags: string;
  summary: string;
  keyFormula: string;
  mlHook: string;
};

export const chapters: TopicChapter[] = [
  {
    slug: "he-phuong-trinh",
    number: "01",
    part: "I",
    partTitle: "Hệ tuyến tính & Đại số Ma trận",
    title: "Hệ tuyến tính, Khử Gauss–Jordan & LU",
    enTitle: "Linear Systems, RREF & LU",
    tags: "Gauss–Jordan · Pivot · Kronecker–Capelli · LU",
    summary:
      "Nhìn hệ phương trình qua cả giao điểm siêu phẳng lẫn tổ hợp cột; khử dòng sơ cấp về RREF và phân tích A = LU.",
    keyFormula: "\\operatorname{rank}(\\mathbf{A}) = \\operatorname{rank}([\\mathbf{A}\\mid\\mathbf{b}])",
    mlHook: "Giải phương trình chuẩn trong Hồi quy tuyến tính & giải hệ dòng chảy mạng.",
  },
  {
    slug: "ma-tran-dinh-thuc",
    number: "02",
    part: "I",
    partTitle: "Hệ tuyến tính & Đại số Ma trận",
    title: "Phép toán Ma trận, Nghịch đảo & Định thức",
    enTitle: "Matrix Operations, Inverse & Determinant",
    tags: "4 cách nhân · [A | I] · Định thức · Cramer",
    summary:
      "Bốn góc nhìn của tích AB, tính không giao hoán, định thức như hệ số phóng đại diện tích có hướng và khử Gauss–Jordan tìm A⁻¹.",
    keyFormula: "\\mathbf{A}^{-1} = \\dfrac{1}{\\det(\\mathbf{A})}\\operatorname{adj}(\\mathbf{A})",
    mlHook: "Tầng Linear/Dense trong Deep Learning, cơ chế Attention QKᵀ và Jacobian đổi biến trong Normalizing Flows.",
  },
  {
    slug: "vector-euclid",
    number: "03",
    part: "I",
    partTitle: "Hệ tuyến tính & Đại số Ma trận",
    title: "Không gian Euclid, Chuẩn Lp, Góc & Hình chiếu",
    enTitle: "Inner Product, Norms & Projections",
    tags: "Dot product · Chuẩn L₁/L₂/L∞ · Cosine · Cauchy–Schwarz",
    summary:
      "Tích vô hướng kết nối tọa độ đại số với góc hình học; các chuẩn đo độ lớn, bất đẳng thức Cauchy–Schwarz và hình chiếu vuông góc.",
    keyFormula: "\\cos\\theta = \\dfrac{\\mathbf{u}\\cdot\\mathbf{v}}{\\|\\mathbf{u}\\|_2\\,\\|\\mathbf{v}\\|_2}",
    mlHook: "Cosine Similarity trong tìm kiếm ngữ nghĩa Vector DB / RAG, điều chuẩn Lasso (L₁) và Ridge (L₂).",
  },
  {
    slug: "span-co-so",
    number: "04",
    part: "II",
    partTitle: "Cấu trúc Không gian & Hình chiếu",
    title: "Tổ hợp tuyến tính, Độc lập, Cơ sở & Đổi tọa độ",
    enTitle: "Span, Independence, Basis & Coordinates",
    tags: "Span · Độc lập · Cơ sở · Ma trận chuyển cơ sở",
    summary:
      "Khi nào một hệ vector dư thừa thông tin? Xây dựng hệ trục tối giản để mọi điểm có bộ tọa độ duy nhất và công thức đổi hệ quy chiếu.",
    keyFormula: "\\mathbf{x} = \\mathbf{P}_{\\mathcal{B}}[\\mathbf{x}]_{\\mathcal{B}} \\iff [\\mathbf{x}]_{\\mathcal{B}} = \\mathbf{P}_{\\mathcal{B}}^{-1}\\mathbf{x}",
    mlHook: "Loại bỏ đặc trưng đa cộng tuyến (multicollinearity) và biểu diễn từ vựng/ảnh trong từ điển đặc trưng.",
  },
  {
    slug: "hang-bon-khong-gian",
    number: "05",
    part: "II",
    partTitle: "Cấu trúc Không gian & Hình chiếu",
    title: "Hạng & Bốn không gian con cơ bản",
    enTitle: "Rank–Nullity & Four Fundamental Subspaces",
    tags: "Col(A) · Null(A) · Row(A) · Trực giao bù",
    summary:
      "Bức tranh toàn cảnh của Gilbert Strang: không gian hàng vuông góc với không gian nghiệm, và định luật bảo toàn số chiều Rank–Nullity.",
    keyFormula: "\\operatorname{rank}(\\mathbf{A}) + \\operatorname{nullity}(\\mathbf{A}) = n",
    mlHook: "Nút cổ chai Autoencoder, LoRA Fine-tuning hạng thấp (ΔW = BA) cho các mô hình ngôn ngữ lớn.",
  },
  {
    slug: "truc-giao-binh-phuong-toi-thieu",
    number: "06",
    part: "II",
    partTitle: "Cấu trúc Không gian & Hình chiếu",
    title: "Trực giao Gram–Schmidt, QR & Bình phương tối thiểu",
    enTitle: "Orthogonality, QR & Least Squares",
    tags: "Gram–Schmidt · A = QR · Ma trận chiếu P · OLS",
    summary:
      "Biến hệ cơ sở xiên thành hệ trục vuông góc chuẩn hóa; dùng hình chiếu vuông góc giải gần đúng hệ vô nghiệm Ax ≈ b.",
    keyFormula: "\\mathbf{A}^T\\mathbf{A}\\hat{\\mathbf{x}} = \\mathbf{A}^T\\mathbf{b}",
    mlHook: "Trái tim toán học của Hồi quy tuyến tính (OLS) và bộ giải ổn định số học QR trong Scikit-learn / NumPy.",
  },
  {
    slug: "bien-doi-tuyen-tinh",
    number: "07",
    part: "III",
    partTitle: "Ánh xạ Hình học, Phổ & Dữ liệu AI",
    title: "Biến đổi tuyến tính, Đơn ánh / Toàn ánh & Hình học",
    enTitle: "Linear Transformations & Geometry",
    tags: "Quay · Phản xạ · Shear · Injective / Onto · Hợp ánh xạ",
    summary:
      "Ánh xạ bảo toàn lưới đường thẳng song song và gốc tọa độ; đọc ngay tính đơn ánh, toàn ánh và phép ghép nối từ các cột ma trận.",
    keyFormula: "T(\\alpha\\mathbf{u} + \\beta\\mathbf{v}) = \\alpha T(\\mathbf{u}) + \\beta T(\\mathbf{v})",
    mlHook: "Data Augmentation ảnh 2D/3D, Spatial Transformer Networks và đồ họa máy tính.",
  },
  {
    slug: "tri-rieng-cheo-hoa",
    number: "08",
    part: "III",
    partTitle: "Ánh xạ Hình học, Phổ & Dữ liệu AI",
    title: "Trị riêng, Vector riêng, Chéo hóa & Chuỗi Markov",
    enTitle: "Eigenvalues, Diagonalization & Markov Chains",
    tags: "det(A − λI) = 0 · A = PDP⁻¹ · Lũy thừa Aᵏ · PageRank",
    summary:
      "Tìm những phương bất biến chỉ co giãn mà không xoay hướng; đổi sang hệ trục riêng để tính A¹⁰⁰ trong chớp mắt và phân tích trạng thái dừng.",
    keyFormula: "\\mathbf{A}\\mathbf{v} = \\lambda\\mathbf{v}, \\qquad \\mathbf{A}^k = \\mathbf{P}\\mathbf{D}^k\\mathbf{P}^{-1}",
    mlHook: "Thuật toán xếp hạng Google PageRank, bùng nổ/triệt tiêu đạo hàm trong RNN và Graph Neural Networks.",
  },
  {
    slug: "svd-toan-phuong-pca",
    number: "09",
    part: "III",
    partTitle: "Ánh xạ Hình học, Phổ & Dữ liệu AI",
    title: "Ma trận đối xứng, Xác định dương, SVD & PCA",
    enTitle: "Spectral Theorem, Positive Definiteness, SVD & PCA",
    tags: "A = QΛQᵀ · xᵀAx > 0 · A = UΣVᵀ · Nén dữ liệu",
    summary:
      "Định lý phổ cho ma trận đối xứng, kiểm tra cực tiểu lồi qua ma trận xác định dương và phân rã kỳ dị SVD cho mọi ma trận chữ nhật.",
    keyFormula: "\\mathbf{A} = \\mathbf{U}\\boldsymbol{\\Sigma}\\mathbf{V}^T = \\sum_{i=1}^r \\sigma_i \\mathbf{u}_i \\mathbf{v}_i^T",
    mlHook: "Giảm chiều dữ liệu PCA, kiểm tra tính lồi qua Hessian, nén ảnh và hệ thống gợi ý Matrix Factorization.",
  },
];

export const partsMeta = [
  {
    part: "I" as const,
    title: "Hệ tuyến tính & Đại số Ma trận",
    blurb: "Từ giải hệ phương trình, phép nhân ma trận, định thức đến hình học vector và góc trong không gian Euclid.",
  },
  {
    part: "II" as const,
    title: "Cấu trúc Không gian & Hình chiếu",
    blurb: "Cơ sở, số chiều, bốn không gian con trực giao bù, trực giao hóa Gram–Schmidt và bài toán bình phương tối thiểu.",
  },
  {
    part: "III" as const,
    title: "Ánh xạ Hình học, Phổ & Dữ liệu AI",
    blurb: "Biến đổi hình học, trị riêng, chéo hóa, dạng toàn phương xác định dương và phân rã SVD/PCA trong Machine Learning.",
  },
];

export function getTopic(slug: string) {
  const idx = chapters.findIndex((c) => c.slug === slug);
  if (idx === -1) return null;
  return {
    chapter: chapters[idx],
    prev: chapters[idx - 1] ?? null,
    next: chapters[idx + 1] ?? null,
  };
}
