import type { Lesson } from '../../types';

/**
 * Từ điển Công thức Điện học, Từ học & Điện động lực học (THPT GDPT 2018 → IPhO → Đại học)
 * Toàn bộ công thức LaTeX dùng String.raw và được kiểm duyệt nghiêm ngặt bởi scripts/audit-katex.mjs.
 * Gồm 5 đại nhóm đầy đủ:
 *  1. Tĩnh điện học (Coulomb, Gauss tích phân/vi phân, 5 vật đối xứng, Điện thế, Poisson/Laplace, Lưỡng cực điện, Tụ phẳng/cầu/trụ, Điện môi D/P/χ_e & điều kiện biên, Ảnh điện)
 *  2. Dòng điện không đổi & Mạch DC (I, J, Ohm vi mô & toàn mạch, R(T), Joule–Lenz, Kirchhoff, Thevenin/Norton, Ghép nguồn, Điện phân Faraday, Quá độ RC/RL/RLC)
 *  3. Dòng điện xoay chiều AC (Hiệu dụng, Z_L/Z_C/Z/Số phức, Cộng hưởng, P/Q/S/cosφ, Cực trị R/L/C/ω, Máy biến áp, Truyền tải, Máy phát 1 pha & 3 pha Sao/Tam giác)
 *  4. Từ tĩnh & Cảm ứng điện từ (Ampère, Lorentz, Cyclotron/Larmor/Lọc vận tốc, Biot–Savart [dây/vòng/ống/Helmholtz], Lưu số Ampère, Thế vectơ A, Lưỡng cực từ, Vật liệu từ B/H/M/χ_m, Faraday–Lenz, e_c động học, Tự cảm, Hỗ cảm, W_m)
 *  5. Điện động lực học & Sóng điện từ (Dòng điện dịch, 4 PT Maxwell chân không/môi trường/tích phân/vi phân/tensor F^{μν}, Mạch LC Thomson, PT sóng, Poynting, Áp suất bức xạ, Skin depth, Ống dẫn sóng, Larmor, Bức xạ lưỡng cực, Liénard–Wiechert)
 */
export const ELECTROMAGNETISM_ENCYCLOPEDIA_LESSONS: Lesson[] = [
  // =========================================================================
  // NHÓM 1: TĨNH ĐIỆN HỌC
  // =========================================================================
  {
    id: 'enc-em-1-tinh-dien',
    grade: 11,
    domainId: 'electromagnetism',
    level: 'olympiad',
    chapterId: 'enc-em-c1',
    chapterTitle: 'Điện từ học 1 · Tĩnh điện học, Gauss, Điện môi & Ảnh điện',
    title: 'Tĩnh điện học toàn diện: Coulomb, Gauss, Poisson–Laplace, Lưỡng cực, Tụ điện, Điện môi & Ảnh điện',
    summary: String.raw`Hệ thống toàn bộ công thức Tĩnh điện học từ cơ bản đến chuyên sâu: định luật Coulomb, định lí Gauss (tích phân & vi phân) cho 5 cấu hình đối xứng kinh điển, điện thế–công lực điện, phương trình Poisson & Laplace, lưỡng cực điện, tụ điện phẳng/cầu/trụ, điện môi ($\vec{D}, \vec{P}, \chi_e$, điều kiện biên) và phương pháp ảnh điện.`,
    keyPoints: [
      String.raw`Trường tĩnh điện là trường thế (xoáy bằng không: $\nabla\times\vec{E} = \vec{0}$), nên công của lực điện không phụ thuộc hình dạng đường đi mà chỉ bằng $q(V_M - V_N)$.`,
      String.raw`Định lí Gauss là công cụ giải tích mạnh nhất để tính nhanh $\vec{E}$ cho mọi phân bố điện tích có đối xứng cầu, trụ hoặc phẳng.`,
      String.raw`Trong điện môi đẳng hướng tuyến tính, vectơ cảm ứng điện $\vec{D} = \varepsilon\varepsilon_0\vec{E}$ chỉ phụ thuộc điện tích tự do ($\nabla\cdot\vec{D} = \rho_f$), còn sự phân cực tạo nên điện tích liên kết.`,
      String.raw`Phương pháp ảnh điện (Method of Images) dựa trên định lí duy nhất nghiệm phương trình Poisson/Laplace, thay thế vật dẫn đẳng thế bằng các điện tích ảnh đặt ngoài miền khảo sát.`,
    ],
    formulas: [
      {
        id: 'f-em-1-1',
        name: 'Định luật Coulomb, Cường độ điện trường & Nguyên lí chồng chất',
        latex: String.raw`\vec{F} = \frac{1}{4\pi\varepsilon_0\varepsilon}\frac{q_1 q_2}{r^2}\hat{r} \quad ; \quad \vec{E} = \frac{\vec{F}}{q} = \frac{1}{4\pi\varepsilon_0}\sum_{i}\frac{q_i}{r_i^2}\hat{r}_i = \frac{1}{4\pi\varepsilon_0}\int\frac{\mathrm{d}q}{r^2}\hat{r}`,
        corollaries: [
          {
            label: String.raw`Hằng số Coulomb $k_e$ trong chân không ($\varepsilon = 1$)`,
            latex: String.raw`k_e = \frac{1}{4\pi\varepsilon_0} \approx 8,98755\times 10^9\unit{N\cdot m^2/C^2} \quad \left(\varepsilon_0 \approx 8,854\times 10^{-12}\unit{F/m}\right)`,
          },
        ],
        variables: [
          { symbol: String.raw`q_1, q_2`, meaning: 'Giá trị đại số các điện tích điểm', unit: 'C' },
          { symbol: String.raw`\varepsilon`, meaning: String.raw`Hằng số điện môi tương đối của môi trường ($\varepsilon \ge 1$)`, unit: 'không thứ nguyên' },
          { symbol: String.raw`\vec{E}`, meaning: 'Vectơ cường độ điện trường', unit: 'V/m (N/C)' },
        ],
        applicableCondition: String.raw`Các điện tích điểm đứng yên trong chân không hoặc trong điện môi đồng chất, đẳng hướng, vô hạn.`,
      },
      {
        id: 'f-em-1-2',
        name: 'Định lí Gauss (Tích phân & Vi phân) và Điện trường 5 cấu hình đối xứng',
        latex: String.raw`\Phi_E = \oint_{S}\vec{E}\cdot\mathrm{d}\vec{S} = \frac{Q_{\text{trong}}}{\varepsilon_0} \quad \Longleftrightarrow \quad \nabla\cdot\vec{E} = \frac{\rho}{\varepsilon_0}`,
        corollaries: [
          {
            label: String.raw`Dây thẳng dài vô hạn (mật độ $\lambda$) & Mặt phẳng rộng vô hạn (mật độ $\sigma$)`,
            latex: String.raw`E_{\text{dây}}(r) = \frac{\lambda}{2\pi\varepsilon_0 r} \quad ; \quad E_{\text{mặt phẳng}} = \frac{\sigma}{2\varepsilon_0} \quad \left(\text{mặt vật dẫn: } E = \frac{\sigma}{\varepsilon_0}\right)`,
          },
          {
            label: String.raw`Mặt cầu rỗng bán kính $R$ tích điện $Q$ & Khối cầu đặc đồng chất (mật độ $\rho$)`,
            latex: String.raw`E_{\text{cầu rỗng}}(r) = \begin{cases} 0 & (r < R) \\ \frac{Q}{4\pi\varepsilon_0 r^2} & (r > R) \end{cases} \quad ; \quad E_{\text{khối cầu}}(r < R) = \frac{\rho r}{3\varepsilon_0} = \frac{Q r}{4\pi\varepsilon_0 R^3}`,
          },
          {
            label: String.raw`Hình trụ đặc dài vô hạn bán kính $R$, mật độ điện tích khối đều $\rho$`,
            latex: String.raw`E_{\text{trụ}}(r) = \begin{cases} \frac{\rho r}{2\varepsilon_0} & (r < R) \\ \frac{\rho R^2}{2\varepsilon_0 r} & (r > R) \end{cases}`,
          },
        ],
        variables: [
          { symbol: String.raw`\lambda, \sigma, \rho`, meaning: 'Mật độ điện tích dài, mặt và khối', unit: 'C/m ; C/m² ; C/m³' },
          { symbol: String.raw`\Phi_E`, meaning: 'Thông lượng điện trường gửi qua mặt kín Gauss $S$', unit: 'V·m' },
        ],
        applicableCondition: String.raw`Định lí Gauss đúng tuyệt đối cho mọi phân bố điện tích (kể cả đang chuyển động); các hệ quả 5 cấu hình yêu cầu đối xứng lý tưởng.`,
      },
      {
        id: 'f-em-1-3',
        name: 'Điện thế, Hiệu điện thế, Công lực điện & Phương trình Poisson – Laplace',
        latex: String.raw`\vec{E} = -\nabla V \quad ; \quad A_{MN} = q(V_M - V_N) = q U_{MN} \quad ; \quad \nabla^2 V = -\frac{\rho}{\varepsilon_0}`,
        corollaries: [
          {
            label: String.raw`Điện thế của điện tích điểm, Điện trường đều & Phương trình Laplace (vùng không có điện tích $\rho = 0$)`,
            latex: String.raw`V(r) = \frac{q}{4\pi\varepsilon_0 r} \quad ; \quad U_{MN} = \int_M^N \vec{E}\cdot\mathrm{d}\vec{\ell} \xrightarrow{\vec{E}=\text{const}} U = E d \quad ; \quad \nabla^2 V = 0`,
          },
        ],
        variables: [
          { symbol: String.raw`V, U_{MN}`, meaning: 'Điện thế (quy ước $V(\\infty) = 0$) và hiệu điện thế giữa hai điểm', unit: 'V' },
          { symbol: String.raw`d`, meaning: 'Hình chiếu độ dịch chuyển dọc theo đường sức điện trường đều', unit: 'm' },
        ],
        applicableCondition: String.raw`Hệ thức $\vec{E} = -\nabla V$ đúng cho trường tĩnh điện ($\pdv{\vec{B}}{t} = \vec{0}$); hệ thức $U = Ed$ chỉ đúng trong điện trường đều.`,
      },
      {
        id: 'f-em-1-4',
        name: 'Lưỡng cực điện (Thế, Trường, Mômen lực & Thế năng)',
        latex: String.raw`\vec{p} = q\vec{\ell} \quad ; \quad V(\vec{r}) = \frac{\vec{p}\cdot\hat{r}}{4\pi\varepsilon_0 r^2} \quad ; \quad \vec{E}(\vec{r}) = \frac{1}{4\pi\varepsilon_0 r^3}\left[3(\vec{p}\cdot\hat{r})\hat{r} - \vec{p}\right]`,
        corollaries: [
          {
            label: String.raw`Mômen lực, Thế năng và Lực tác dụng lên lưỡng cực trong điện trường ngoài $\vec{E}$`,
            latex: String.raw`\vec{\tau} = \vec{p}\times\vec{E} \quad ; \quad U = -\vec{p}\cdot\vec{E} \quad ; \quad \vec{F} = (\vec{p}\cdot\nabla)\vec{E}`,
          },
        ],
        variables: [
          { symbol: String.raw`\vec{p}`, meaning: 'Vectơ mômen lưỡng cực điện (hướng từ điện tích âm $-q$ sang dương $+q$)', unit: 'C·m' },
        ],
        applicableCondition: String.raw`Biểu thức $V(\vec{r}), \vec{E}(\vec{r})$ đúng ở khoảng cách lớn so với kích thước lưỡng cực ($r \gg \ell$, lưỡng cực điểm).`,
      },
      {
        id: 'f-em-1-5',
        name: 'Tụ điện (Phẳng / Cầu / Trụ), Ghép tụ, Năng lượng & Mật độ năng lượng điện trường',
        latex: String.raw`C = \frac{Q}{U} \quad ; \quad W_C = \frac{1}{2}C U^2 = \frac{Q^2}{2C} = \frac{1}{2}Q U \quad ; \quad w_e = \frac{1}{2}\varepsilon\varepsilon_0 E^2 = \frac{1}{2}\vec{E}\cdot\vec{D}`,
        corollaries: [
          {
            label: String.raw`Điện dung tụ phẳng, tụ cầu ($R_1 < R_2$) và tụ trụ đồng trục dài $L$`,
            latex: String.raw`C_{\text{phẳng}} = \frac{\varepsilon\varepsilon_0 S}{d} \quad ; \quad C_{\text{cầu}} = \frac{4\pi\varepsilon\varepsilon_0 R_1 R_2}{R_2 - R_1} \quad ; \quad C_{\text{trụ}} = \frac{2\pi\varepsilon\varepsilon_0 L}{\ln(R_2 / R_1)}`,
          },
          {
            label: String.raw`Ghép tụ nối tiếp và ghép tụ song song`,
            latex: String.raw`\frac{1}{C_{\text{nt}}} = \sum_i \frac{1}{C_i} \quad ; \quad C_{\text{ss}} = \sum_i C_i`,
          },
        ],
        variables: [
          { symbol: String.raw`C`, meaning: 'Điện dung của tụ điện', unit: 'F (Farad)' },
          { symbol: String.raw`w_e`, meaning: 'Mật độ năng lượng điện trường trên một đơn vị thể tích', unit: 'J/m³' },
        ],
        applicableCondition: String.raw`Bỏ qua hiệu ứng bờ (rìa tụ phẳng khi $d \ll \sqrt{S}$, trụ dài $L \gg R_2$); điện môi tuyến tính chưa bị đánh thủng.`,
      },
      {
        id: 'f-em-1-6',
        name: 'Điện môi (D, P, χₑ, Điều kiện biên) & Phương pháp Ảnh điện',
        latex: String.raw`\vec{D} = \varepsilon_0\vec{E} + \vec{P} = \varepsilon_0(1 + \chi_e)\vec{E} = \varepsilon\varepsilon_0\vec{E} \quad ; \quad \nabla\cdot\vec{D} = \rho_f`,
        corollaries: [
          {
            label: String.raw`Mật độ điện tích phân cực (liên kết) & Điều kiện biên tại mặt phân cách 2 điện môi`,
            latex: String.raw`\sigma_b = \vec{P}\cdot\hat{n}, \quad \rho_b = -\nabla\cdot\vec{P} \quad ; \quad E_{1t} = E_{2t}, \quad D_{2n} - D_{1n} = \sigma_f`,
          },
          {
            label: String.raw`Phương pháp Ảnh điện: điện tích $q$ trước mặt phẳng dẫn nối đất (cách $d$) & mặt cầu dẫn bán kính $R$ (cách tâm $a > R$)`,
            latex: String.raw`\text{Mặt phẳng: } q' = -q,\; F = \frac{q^2}{16\pi\varepsilon_0 d^2} \quad ; \quad \text{Mặt cầu nối đất: } q' = -q\frac{R}{a},\; b = \frac{R^2}{a}`,
          },
        ],
        variables: [
          { symbol: String.raw`\vec{D}, \vec{P}`, meaning: 'Vectơ cảm ứng điện (dịch chuyển điện) và vectơ phân cực điện môi', unit: 'C/m²' },
          { symbol: String.raw`\chi_e`, meaning: String.raw`Độ cảm điện môi ($\varepsilon = 1 + \chi_e$)`, unit: 'không thứ nguyên' },
        ],
        applicableCondition: String.raw`Hệ thức $\vec{P} = \varepsilon_0\chi_e\vec{E}$ áp dụng cho điện môi tuyến tính, đẳng hướng (không áp dụng trực tiếp cho vật liệu sắt điện có trễ).`,
      },
    ],
    applicableConditions: [
      String.raw`Bên trong vật dẫn ở trạng thái cân bằng tĩnh điện: $\vec{E} = \vec{0}$, điện thế $V = \text{const}$ và toàn bộ điện tích dư phân bố hoàn toàn trên bề mặt ngoài.`,
    ],
    pitfalls: [
      String.raw`Trong phương pháp ảnh điện, lực tương tác lên $q$ được tính như giữa $q$ và $q'$, nhưng năng lượng tương tác của hệ CHỈ BẰNG MỘT NỬA: $W = -\frac{q^2}{16\pi\varepsilon_0 d}$ (vì trường chỉ tồn tại ở một nửa không gian!).`,
    ],
    examples: [
      {
        id: 'ex-em-1-1',
        title: 'Lực hút của điện tích điểm với mặt phẳng kim loại nối đất',
        problem: String.raw`Đặt điện tích điểm $q = 2\unit{\mu C}$ trong chân không cách một tấm kim loại phẳng rộng vô hạn nối đất một khoảng $d = 30\unit{cm}$. Tính độ lớn lực hút giữa điện tích và tấm kim loại.`,
        solution: String.raw`Thay tấm kim loại nối đất bằng điện tích ảnh $q' = -q$ đặt đối xứng bên kia mặt phẳng, cách $q$ một khoảng $2d = 0,6\unit{m}$.
Lực hút tĩnh điện:
$$F = k_e\frac{q^2}{(2d)^2} = 9\times 10^9 \cdot \frac{(2\times 10^{-6})^2}{0,6^2} = 0,10\unit{N}.$$`,
        answer: String.raw`$F = 0,10\unit{N}$`,
      },
    ],
    relatedTopic: 'Điện trường',
    tags: ['tĩnh điện', 'coulomb', 'gauss', 'poisson', 'laplace', 'lưỡng cực', 'tụ điện', 'điện môi', 'ảnh điện'],
  },

  // =========================================================================
  // NHÓM 2: DÒNG ĐIỆN KHÔNG ĐỔI & MẠCH DC
  // =========================================================================
  {
    id: 'enc-em-2-dong-dien-dc',
    grade: 11,
    domainId: 'electromagnetism',
    level: 'olympiad',
    chapterId: 'enc-em-c2',
    chapterTitle: 'Điện từ học 2 · Dòng điện không đổi, Mạch DC & Quá độ RC–RL–RLC',
    title: 'Mạch DC toàn diện: Ohm vi mô, Kirchhoff, Thevenin–Norton, Faraday điện phân & Mạch quá độ RC, RL, RLC',
    summary: String.raw`Tổng hợp trọn bộ quy luật dòng điện một chiều và mạch quá độ: mật độ dòng điện $\vec{J}$, định luật Ohm dạng vi mô và toàn mạch, điện trở theo nhiệt độ, Joule–Lenz, 2 định luật Kirchhoff, định lí Thevenin & Norton, ghép nguồn, điện phân Faraday và nghiệm quá độ cho mạch RC, RL, RLC.`,
    keyPoints: [
      String.raw`Phương trình liên tục bảo toàn điện tích $\nabla\cdot\vec{J} + \pdv{\rho}{t} = 0$ suy ra Định luật I Kirchhoff (tại nút mạch dừng $\sum I = 0$).`,
      String.raw`Định lí Thevenin và Norton cho phép rút gọn bất kì mạng mạch tuyến tính hai cực phức tạp nào thành duy nhất 1 nguồn áp nối tiếp $R_{\text{Th}}$ hoặc 1 nguồn dòng song song $R_{\text{N}}$.`,
      String.raw`Trong mạch quá độ, điện áp trên tụ điện $u_C(t)$ và dòng điện qua cuộn cảm $i_L(t)$ không thể nhảy vọt tức thời (liên tục tại thời điểm đóng/ngắt khóa $K$).`,
    ],
    formulas: [
      {
        id: 'f-em-2-1',
        name: 'Cường độ dòng điện, Mật độ dòng J, Định luật Ohm vi mô & Toàn mạch',
        latex: String.raw`I = \dv{q}{t} = \int_S \vec{J}\cdot\mathrm{d}\vec{S} \quad ; \quad \vec{J} = n_e q\vec{v}_d = \sigma\vec{E} \quad ; \quad I = \frac{\mathcal{E}}{R + r}`,
        corollaries: [
          {
            label: String.raw`Điện trở dây dẫn, Sự phụ thuộc nhiệt độ $\rho(t)$ & Định luật Joule–Lenz`,
            latex: String.raw`R = \rho\frac{\ell}{S}, \quad \rho(t) = \rho_0[1 + \alpha(t - t_0)] \quad ; \quad Q = I^2 R t, \quad w_{\text{Joule}} = \vec{J}\cdot\vec{E} = \sigma E^2`,
          },
          {
            label: String.raw`Định luật Faraday về điện phân (khối lượng chất giải phóng ở điện cực)`,
            latex: String.raw`m = \frac{1}{F}\frac{A}{n}I t \quad \left(F = N_A e \approx 96\,485\unit{C/mol}\right)`,
          },
        ],
        variables: [
          { symbol: String.raw`\vec{J}, \sigma`, meaning: String.raw`Mật độ dòng điện và độ dẫn điện riêng ($\sigma = 1/\rho$)`, unit: 'A/m² ; S/m' },
          { symbol: String.raw`\vec{v}_d`, meaning: 'Vận tốc trôi (drift velocity) của hạt tải điện', unit: 'm/s' },
          { symbol: String.raw`A, n, F`, meaning: 'Khối lượng mol nguyên tử, hóa trị và hằng số Faraday', unit: 'g/mol ; — ; C/mol' },
        ],
        applicableCondition: String.raw`Định luật Ohm tuyến tính đúng cho vật dẫn kim loại ở nhiệt độ ổn định (không đúng cho điốt, bóng đèn dây tóc nóng sáng mạnh hay chất khí phóng điện).`,
      },
      {
        id: 'f-em-2-2',
        name: 'Hai định luật Kirchhoff, Định lí Thevenin – Norton & Ghép bộ nguồn',
        latex: String.raw`\sum_{\text{nút}} I_k = 0 \quad ; \quad \sum_{\text{vòng kín}} \mathcal{E}_k = \sum_{\text{vòng kín}} I_k R_k`,
        corollaries: [
          {
            label: String.raw`Định lí Thevenin & Định lí Norton (rút gọn mạch tuyến tính 2 cực A–B)`,
            latex: String.raw`U_{\text{Th}} = U_{AB,\text{hở}}, \quad I_{\text{N}} = I_{AB,\text{ngắn mạch}} = \frac{U_{\text{Th}}}{R_{\text{Th}}}, \quad R_{\text{N}} = R_{\text{Th}}`,
          },
          {
            label: String.raw`Ghép bộ nguồn: Nối tiếp, Song song ($m$ nguồn giống nhau) & Hỗn hợp đối xứng ($n$ dãy $\times$ $m$ nguồn)`,
            latex: String.raw`\text{NT: } \mathcal{E}_b = \sum\mathcal{E}_i,\; r_b = \sum r_i \quad ; \quad \text{SS: } \mathcal{E}_b = \mathcal{E},\; r_b = \frac{r}{m} \quad ; \quad \text{HH: } \mathcal{E}_b = m\mathcal{E},\; r_b = \frac{m r}{n}`,
          },
        ],
        variables: [
          { symbol: String.raw`U_{\text{Th}}, R_{\text{Th}}`, meaning: 'Điện áp hở mạch và điện trở tương đương nhìn từ hai cực $A, B$ khi triệt tiêu các nguồn độc lập', unit: 'V ; Ω' },
        ],
        applicableCondition: String.raw`Kirchhoff áp dụng cho mạch thông số tập trung (kích thước mạch $\ll$ bước sóng tín hiệu); Thevenin/Norton chỉ áp dụng cho mạch chứa các phần tử tuyến tính.`,
      },
      {
        id: 'f-em-2-3',
        name: 'Mạch quá độ RC, RL & Mạch RLC tự do tắt dần',
        latex: String.raw`\text{RC: } R\dv{q}{t} + \frac{q}{C} = \mathcal{E} \quad ; \quad \text{RL: } L\dv{i}{t} + R i = \mathcal{E} \quad ; \quad \text{RLC: } L\ddot{q} + R\dot{q} + \frac{q}{C} = 0`,
        corollaries: [
          {
            label: String.raw`Nạp và xả tụ mạch RC (hằng số thời gian $\tau_C = R C$)`,
            latex: String.raw`q_{\text{nạp}}(t) = C\mathcal{E}\left(1 - e^{-t/(RC)}\right), \quad i(t) = \frac{\mathcal{E}}{R}e^{-t/(RC)} \quad ; \quad q_{\text{xả}}(t) = Q_0 e^{-t/(RC)}`,
          },
          {
            label: String.raw`Đóng và ngắt mạch RL (hằng số thời gian $\tau_L = L / R$)`,
            latex: String.raw`i_{\text{đóng}}(t) = \frac{\mathcal{E}}{R}\left(1 - e^{-Rt/L}\right) \quad ; \quad i_{\text{tắt}}(t) = I_0 e^{-Rt/L}`,
          },
          {
            label: String.raw`Dao động tự do tắt dần mạch RLC ($\beta = R/(2L)$, $\omega_0 = 1/\sqrt{LC}$)`,
            latex: String.raw`q(t) = Q_0 e^{-\beta t}\cos(\omega' t + \varphi) \quad \left(\omega' = \sqrt{\frac{1}{LC} - \frac{R^2}{4 L^2}}, \text{ khi } R < 2\sqrt{\frac{L}{C}}\right)`,
            note: String.raw`Điện trở tới hạn: $R_{\text{th}} = 2\sqrt{L/C}$; khi $R \ge R_{\text{th}}$ mạch xả không tuần hoàn.`,
          },
        ],
        variables: [
          { symbol: String.raw`\tau_C, \tau_L`, meaning: 'Hằng số thời gian đặc trưng tốc độ nạp/xả của mạch RC và RL', unit: 's' },
          { symbol: String.raw`R_{\text{th}}`, meaning: 'Điện trở tắt dần tới hạn của mạch RLC', unit: 'Ω' },
        ],
        applicableCondition: String.raw`Các linh kiện $R, L, C$ lí tưởng, tuyến tính và không đổi theo thời gian.`,
      },
    ],
    applicableConditions: [
      String.raw`Khi công suất mạch ngoài đạt cực đại ($P_{\max} = \mathcal{E}^2/(4r)$ khi $R = r$), hiệu suất nguồn điện chỉ đạt $H = 50\%$.`,
    ],
    pitfalls: [
      String.raw`Trong quá trình nạp tụ $C$ qua điện trở $R$ bởi nguồn áp không đổi $\mathcal{E}$, đúng một nửa năng lượng nguồn cung cấp ($C\mathcal{E}^2$) tỏa thành nhiệt trên $R$ ($\frac{1}{2}C\mathcal{E}^2$), bất kể giá trị $R$ lớn hay nhỏ!`,
    ],
    examples: [
      {
        id: 'ex-em-2-1',
        title: 'Điện trở tới hạn trong mạch RLC nối tiếp',
        problem: String.raw`Một mạch RLC nối tiếp có $L = 0,2\unit{H}$ và $C = 50\unit{\mu F}$. Tính giá trị điện trở lớn nhất $R_{\text{th}}$ để mạch còn có thể thực hiện dao động điện từ tắt dần tự do.`,
        solution: String.raw`Điều kiện dao động tắt dần yếu là $R < R_{\text{th}} = 2\sqrt{\frac{L}{C}}$:
$$R_{\text{th}} = 2\sqrt{\frac{0,2}{50\times 10^{-6}}} = 2\sqrt{4000} = 40\sqrt{10} \approx 126,5\unit{\Omega}.$$`,
        answer: String.raw`$R_{\text{th}} \approx 126,5\unit{\Omega}$`,
      },
    ],
    relatedTopic: 'Dòng điện không đổi',
    tags: ['dòng điện dc', 'ohm', 'kirchhoff', 'thevenin', 'norton', 'điện phân', 'quá độ rc rl rlc'],
  },

  // =========================================================================
  // NHÓM 3: DÒNG ĐIỆN XOAY CHIỀU (AC)
  // =========================================================================
  {
    id: 'enc-em-3-xoay-chieu-ac',
    grade: 12,
    domainId: 'electromagnetism',
    level: 'olympiad',
    chapterId: 'enc-em-c3',
    chapterTitle: 'Điện từ học 3 · Dòng điện xoay chiều AC, Cực trị RLC & Hệ 3 pha',
    title: 'Dòng điện xoay chiều AC: Số phức, Công suất P–Q–S, Cực trị R–L–C–ω, Máy biến áp & Máy phát 3 pha',
    summary: String.raw`Toàn bộ công thức dòng điện xoay chiều hình sin chuẩn thi HSG/THPT và kỹ thuật điện: giá trị hiệu dụng, cảm kháng–dung kháng–tổng trở số phức, cộng hưởng điện, 4 dạng công suất ($p(t), P, Q, S$), đầy đủ bài toán cực trị mạch RLC theo $R, L, C, \omega$, máy biến áp, truyền tải điện đi xa và mạch 3 pha mắc Sao / Tam giác.`,
    keyPoints: [
      String.raw`Phương pháp số phức biến phương trình vi tích phân mạch AC thành đại số định luật Ohm $\tilde{U} = \tilde{I}\tilde{Z}$ với tổng trở phức $\tilde{Z} = R + j(\omega L - \frac{1}{\omega C})$.`,
      String.raw`Công suất phức $\tilde{S} = \tilde{U}\tilde{I}^* = P + jQ$ gom đồng thời công suất tác dụng $P$ (W), công suất phản kháng $Q$ (var) và công suất biểu kiến $S$ (VA).`,
      String.raw`Trong truyền tải điện đi xa, tăng điện áp truyền tải $U$ lên $k$ lần giúp giảm công suất hao phí tỏa nhiệt trên dây đi $k^2$ lần.`,
      String.raw`Hệ thống điện 3 pha đối xứng mắc hình Sao (Y) có $U_d = \sqrt{3}\,U_p$, mắc Tam giác ($\Delta$) có $I_d = \sqrt{3}\,I_p$, tạo từ trường quay đều vận hành động cơ không đồng bộ.`,
    ],
    formulas: [
      {
        id: 'f-em-3-1',
        name: 'Giá trị hiệu dụng, Cảm kháng, Dung kháng, Tổng trở số phức & Cộng hưởng',
        latex: String.raw`I = \frac{I_0}{\sqrt{2}}, \quad U = \frac{U_0}{\sqrt{2}} \quad ; \quad \tilde{Z} = R + j\left(\omega L - \frac{1}{\omega C}\right) \quad ; \quad Z = \sqrt{R^2 + (Z_L - Z_C)^2}`,
        corollaries: [
          {
            label: String.raw`Độ lệch pha $\varphi = \varphi_u - \varphi_i$ & Điều kiện cộng hưởng điện`,
            latex: String.raw`\tan\varphi = \frac{Z_L - Z_C}{R} \quad ; \quad \text{Cộng hưởng: } Z_L = Z_C \iff \omega_0 = \frac{1}{\sqrt{LC}}, \; Z_{\min} = R, \; \varphi = 0`,
          },
        ],
        variables: [
          { symbol: String.raw`Z_L, Z_C`, meaning: String.raw`Cảm kháng ($Z_L = \omega L$) và dung kháng ($Z_C = 1/(\omega C)$)`, unit: 'Ω' },
          { symbol: String.raw`\tilde{Z}`, meaning: 'Tổng trở phức (với đơn vị ảo $j^2 = -1$)', unit: 'Ω' },
        ],
        applicableCondition: String.raw`Dòng điện xoay chiều hình sin chế độ xác lập (dừng), mạch gồm các phần tử $R, L, C$ tuyến tính.`,
      },
      {
        id: 'f-em-3-2',
        name: 'Công suất tức thời, Tác dụng (P), Phản kháng (Q), Biểu kiến (S) & Hệ số công suất',
        latex: String.raw`P = U I\cos\varphi = I^2 R \quad ; \quad Q = U I\sin\varphi \quad ; \quad S = U I = \sqrt{P^2 + Q^2} \quad ; \quad \cos\varphi = \frac{R}{Z}`,
        corollaries: [
          {
            label: String.raw`Công suất tức thời $p(t)$ & Công suất phức $\tilde{S}$`,
            latex: String.raw`p(t) = u(t)i(t) = U I\cos\varphi + U I\cos(2\omega t + \varphi_u + \varphi_i) \quad ; \quad \tilde{S} = \tilde{U}\tilde{I}^* = P + j Q`,
          },
        ],
        variables: [
          { symbol: String.raw`P, Q, S`, meaning: 'Công suất tác dụng (trung bình), công suất phản kháng và công suất biểu kiến', unit: 'W ; var ; VA' },
          { symbol: String.raw`\cos\varphi`, meaning: 'Hệ số công suất của tải xoay chiều ($0 \\le \\cos\\varphi \\le 1$)', unit: 'không thứ nguyên' },
        ],
        applicableCondition: String.raw`Áp dụng cho điện áp và dòng điện hình sin cùng tần số $\omega$; nếu có sóng hài bậc cao phải tính riêng cho từng họa âm.`,
      },
      {
        id: 'f-em-3-3',
        name: 'Bộ công thức Cực trị mạch RLC nối tiếp khi thay đổi R, L, C hoặc ω',
        latex: String.raw`\text{Đổi } R: \; R = |Z_L - Z_C| \implies P_{\max} = \frac{U^2}{2|Z_L - Z_C|} \quad ; \quad P(R_1) = P(R_2) \implies R_1 R_2 = (Z_L - Z_C)^2`,
        corollaries: [
          {
            label: String.raw`Thay đổi $L$ để $U_L$ cực đại & Thay đổi $C$ để $U_C$ cực đại`,
            latex: String.raw`Z_L = \frac{R^2 + Z_C^2}{Z_C} \implies U_{L,\max} = \frac{U\sqrt{R^2 + Z_C^2}}{R} \quad ; \quad Z_C = \frac{R^2 + Z_L^2}{Z_L} \implies U_{C,\max} = \frac{U\sqrt{R^2 + Z_L^2}}{R}`,
          },
          {
            label: String.raw`Thay đổi $\omega$ để $U_L$ cực đại ($\omega_L$) và $U_C$ cực đại ($\omega_C$)`,
            latex: String.raw`\omega_L = \frac{1}{C\sqrt{\frac{L}{C} - \frac{R^2}{2}}}, \quad \omega_C = \frac{1}{L}\sqrt{\frac{L}{C} - \frac{R^2}{2}} \quad ; \quad \omega_L \omega_C = \omega_0^2 = \frac{1}{LC}`,
            note: String.raw`Cực đại đồng nhất: $U_{L,\max} = U_{C,\max} = \frac{2 U L}{R\sqrt{4 L C - R^2 C^2}}$ (điều kiện $R^2 < 2L/C$).`,
          },
        ],
        variables: [
          { symbol: String.raw`U`, meaning: 'Điện áp hiệu dụng hai đầu đoạn mạch RLC giữ không đổi', unit: 'V' },
        ],
        applicableCondition: String.raw`Cuộn dây thuần cảm ($r = 0$) và điện áp hiệu dụng đầu vào $U$ giữ không đổi; khi cuộn dây có điện trở $r$ thì thay $R \to R + r$.`,
      },
      {
        id: 'f-em-3-4',
        name: 'Máy biến áp, Truyền tải điện năng & Máy phát điện 1 pha / 3 pha (Sao – Tam giác)',
        latex: String.raw`\frac{U_1}{U_2} = \frac{N_1}{N_2} = \frac{I_2}{I_1} \quad ; \quad \Delta P = \frac{P^2 R_{\text{dây}}}{U^2\cos^2\varphi} \quad ; \quad f = n p`,
        corollaries: [
          {
            label: String.raw`Mạch 3 pha đối xứng: Mắc Sao (Y), Mắc Tam giác ($\Delta$) & Công suất 3 pha`,
            latex: String.raw`\text{Sao (Y): } U_d = \sqrt{3}\,U_p,\; I_d = I_p \quad ; \quad \text{Tam giác (}\Delta\text{): } U_d = U_p,\; I_d = \sqrt{3}\,I_p \quad ; \quad P_{3\text{p}} = \sqrt{3}\,U_d I_d\cos\varphi`,
          },
        ],
        variables: [
          { symbol: String.raw`n, p`, meaning: 'Tốc độ quay rôto (vòng/giây) và số cặp cực từ của máy phát', unit: 'vòng/s ; cặp cực' },
          { symbol: String.raw`U_d, U_p`, meaning: 'Điện áp dây và điện áp pha trong hệ thống 3 pha', unit: 'V' },
          { symbol: String.raw`\Delta P`, meaning: 'Công suất hao phí tỏa nhiệt trên đường dây tải điện', unit: 'W' },
        ],
        applicableCondition: String.raw`Máy biến áp lí tưởng bỏ qua tổn hao đồng và dòng Foucault lõi thép; công thức 3 pha áp dụng cho nguồn và tải 3 pha đối xứng (cân bằng).`,
      },
    ],
    applicableConditions: [
      String.raw`Các hệ thức pha và tổng trở chỉ viết được cho nguồn sin chuẩn; nếu có nhiều tần số chồng chất cần áp dụng phân tích Fourier.`,
    ],
    pitfalls: [
      String.raw`Khi thay đổi $L$ để $U_L$ cực đại, điện áp toàn mạch $u$ vuông pha với $u_{RC}$ (KHÔNG phải cộng hưởng $Z_L = Z_C$), nên $U_{L,\max}$ có thể lớn hơn nhiều điện áp nguồn $U$!`,
    ],
    examples: [
      {
        id: 'ex-em-3-1',
        title: 'Cực đại điện áp trên tụ điện khi thay đổi điện dung C',
        problem: String.raw`Đặt điện áp hiệu dụng $U = 100\unit{V}$ vào đoạn mạch RLC nối tiếp có $R = 30\unit{\Omega}$ và $Z_L = 40\unit{\Omega}$. Điều chỉnh $C$ để điện áp hiệu dụng $U_C$ đạt cực đại. Tính giá trị $Z_C$ và $U_{C,\max}$.`,
        solution: String.raw`Điều kiện để $U_C$ đạt cực đại:
$$Z_C = \frac{R^2 + Z_L^2}{Z_L} = \frac{30^2 + 40^2}{40} = \frac{2500}{40} = 62,5\unit{\Omega}.$$
Giá trị cực đại của $U_C$:
$$U_{C,\max} = \frac{U\sqrt{R^2 + Z_L^2}}{R} = \frac{100 \cdot 50}{30} \approx 166,7\unit{V}.$$`,
        answer: String.raw`$Z_C = 62,5\unit{\Omega}$, $U_{C,\max} \approx 166,7\unit{V}$`,
      },
    ],
    relatedTopic: 'Từ trường',
    tags: ['xoay chiều', 'rlc', 'số phức', 'cực trị rlc', 'cộng hưởng', 'máy biến áp', '3 pha'],
  },

  // =========================================================================
  // NHÓM 4: TỪ TĨNH & CẢM ỨNG ĐIỆN TỪ
  // =========================================================================
  {
    id: 'enc-em-4-tu-tinh-cam-ung',
    grade: 12,
    domainId: 'electromagnetism',
    level: 'olympiad',
    chapterId: 'enc-em-c4',
    chapterTitle: 'Điện từ học 4 · Từ tĩnh, Vật liệu từ & Cảm ứng điện từ',
    title: 'Từ tĩnh & Cảm ứng: Lorentz, Cyclotron, Biot–Savart, Helmholtz, Thế A, Vật liệu từ, Faraday–Lenz & Tự cảm–Hỗ cảm',
    summary: String.raw`Phủ kín toàn bộ Từ tĩnh học và Cảm ứng điện từ: lực Ampère, lực Lorentz & quỹ đạo hạt mang điện (cyclotron, bán kính Larmor, lọc vận tốc), định luật Biot–Savart–Laplace (dây thẳng, vòng tròn, ống dây, cuộn Helmholtz), định lí lưu số Ampère, thế vectơ từ $\vec{A}$, lưỡng cực từ, vật liệu từ ($\vec{B}, \vec{H}, \vec{M}, \chi_m$), định luật Faraday–Lenz, suất điện động động học, tự cảm–hỗ cảm và mật độ năng lượng từ trường.`,
    keyPoints: [
      String.raw`Lực từ Lorentz $q\vec{v}\times\vec{B}$ luôn vuông góc với vận tốc $\vec{v}$ nên KHÔNG sinh công và không làm đổi độ lớn vận tốc hạt, chỉ làm uốn cong quỹ đạo.`,
      String.raw`Không tồn tại đơn cực từ tự do ($\nabla\cdot\vec{B} = 0$), do đó từ trường luôn biểu diễn được qua xoáy của thế vectơ từ: $\vec{B} = \nabla\times\vec{A}$.`,
      String.raw`Trong vật liệu từ, cường độ từ trường $\vec{H}$ do dòng điện dẫn tự do sinh ra ($\oint\vec{H}\cdot\mathrm{d}\vec{\ell} = I_f$), còn $\vec{B} = \mu_0(\vec{H} + \vec{M})$ bao gồm cả đóng góp từ hóa của vật chất.`,
      String.raw`Định luật Faraday–Lenz thống nhất cả hai cơ chế sinh suất điện động cảm ứng: từ trường biến thiên theo thời gian (điện trường xoáy) và thanh dẫn chuyển động cắt đường sức (lực Lorentz).`,
    ],
    formulas: [
      {
        id: 'f-em-4-1',
        name: 'Lực từ Ampère, Lực Lorentz & Quỹ đạo hạt mang điện (Larmor, Cyclotron, Lọc vận tốc)',
        latex: String.raw`\mathrm{d}\vec{F} = I\,\mathrm{d}\vec{\ell}\times\vec{B} \quad ; \quad \vec{F}_L = q(\vec{E} + \vec{v}\times\vec{B})`,
        corollaries: [
          {
            label: String.raw`Bán kính Larmor $R$, Tần số góc Cyclotron $\omega_c$ & Bộ lọc vận tốc ($\vec{E} \perp \vec{B}$)`,
            latex: String.raw`R = \frac{m v_\perp}{|q| B} \quad ; \quad \omega_c = \frac{|q| B}{m}, \quad T_c = \frac{2\pi m}{|q| B} \quad ; \quad v_{\text{lọc}} = \frac{E}{B}`,
          },
        ],
        variables: [
          { symbol: String.raw`\vec{B}`, meaning: 'Vectơ cảm ứng từ', unit: 'T (Tesla)' },
          { symbol: String.raw`R, \omega_c`, meaning: 'Bán kính quỹ đạo tròn (Larmor) và tần số góc cyclotron của hạt', unit: 'm ; rad/s' },
        ],
        applicableCondition: String.raw`Biểu thức bán kính Larmor và chu kì cyclotron cổ điển đúng khi $v \ll c$; khi hạt tương đối tính thay $m \to \gamma m_0$.`,
      },
      {
        id: 'f-em-4-2',
        name: 'Định luật Biot–Savart–Laplace, Lưu số Ampère & Thế vectơ từ A',
        latex: String.raw`\mathrm{d}\vec{B} = \frac{\mu_0}{4\pi}\frac{I\,\mathrm{d}\vec{\ell}\times\hat{r}}{r^2} \quad ; \quad \oint_C \vec{B}\cdot\mathrm{d}\vec{\ell} = \mu_0 I_{\text{xuyên}} \quad ; \quad \vec{B} = \nabla\times\vec{A}`,
        corollaries: [
          {
            label: String.raw`4 cấu hình dòng điện chuẩn: Dây thẳng dài, Vòng dây tròn, Ống dây dài & Cặp cuộn Helmholtz`,
            latex: String.raw`\begin{aligned} B_{\text{dây thẳng}} &= \frac{\mu_0 I}{2\pi r} & B_{\text{trục vòng}} &= \frac{\mu_0 I R^2}{2(R^2 + x^2)^{3/2}} \xrightarrow{x=0} \frac{\mu_0 I}{2R} \\ B_{\text{ống dây}} &= \mu_0 n I = \mu_0\frac{N}{\ell}I & B_{\text{Helmholtz}} &= \left(\frac{4}{5}\right)^{3/2}\frac{\mu_0 N I}{R} \approx 0,7155\frac{\mu_0 N I}{R} \end{aligned}`,
            note: String.raw`Cặp cuộn dây Helmholtz gồm 2 cuộn giống nhau bán kính $R$, đặt đồng trục cách nhau đúng $d = R$, tạo vùng từ trường gần như đều tuyệt đối ở tâm.`,
          },
          {
            label: String.raw`Phương trình Poisson cho thế vectơ từ trong chuẩn Coulomb ($\nabla\cdot\vec{A} = 0$)`,
            latex: String.raw`\nabla^2\vec{A} = -\mu_0\vec{J} \implies \vec{A}(\vec{r}) = \frac{\mu_0}{4\pi}\int\frac{\vec{J}(\vec{r}')}{|\vec{r} - \vec{r}'|}\,\mathrm{d}V'`,
          },
        ],
        variables: [
          { symbol: String.raw`\mu_0`, meaning: String.raw`Hằng số từ của chân không ($\approx 4\pi\times 10^{-7}$)`, unit: 'H/m (T·m/A)' },
          { symbol: String.raw`\vec{A}`, meaning: 'Thế vectơ từ (magnetic vector potential)', unit: 'T·m (Wb/m)' },
        ],
        applicableCondition: String.raw`Từ tĩnh học áp dụng cho dòng điện không đổi ($\nabla\cdot\vec{J} = 0$, bỏ qua dòng điện dịch).`,
      },
      {
        id: 'f-em-4-3',
        name: 'Lưỡng cực từ & Vật liệu từ (B, H, M, χₘ)',
        latex: String.raw`\vec{\mu} = N I\vec{S} \quad ; \quad \vec{\tau} = \vec{\mu}\times\vec{B}, \quad U = -\vec{\mu}\cdot\vec{B} \quad ; \quad \vec{B} = \mu_0(\vec{H} + \vec{M}) = \mu_0(1 + \chi_m)\vec{H}`,
        corollaries: [
          {
            label: String.raw`Định lí Ampère trong vật liệu từ & Phân loại chất từ tính theo $\chi_m$`,
            latex: String.raw`\oint_C \vec{H}\cdot\mathrm{d}\vec{\ell} = I_{\text{tự do}} \quad ; \quad \mu_r = 1 + \chi_m \quad \begin{cases} \chi_m < 0: & \text{Nghịch từ (Cu, Bi, siêu dẫn } \chi_m = -1\text{)} \\ \chi_m > 0: & \text{Thuận từ (Al, O}_2\text{)} \\ \chi_m \gg 1: & \text{Sắt từ (Fe, Ni, Co dưới } T_{\text{Curie}}\text{)} \end{cases}`,
          },
        ],
        variables: [
          { symbol: String.raw`\vec{\mu}`, meaning: 'Mômen lưỡng cực từ của vòng dòng điện', unit: 'A·m² (J/T)' },
          { symbol: String.raw`\vec{H}, \vec{M}`, meaning: 'Cường độ từ trường phụ và vectơ độ từ hóa (mômen từ/thể tích)', unit: 'A/m' },
          { symbol: String.raw`\chi_m, \mu_r`, meaning: 'Độ cảm từ và độ từ thẩm tương đối của vật liệu', unit: 'không thứ nguyên' },
        ],
        applicableCondition: String.raw`Quan hệ tuyến tính $\vec{M} = \chi_m\vec{H}$ đúng cho chất nghịch từ và thuận từ ở trường không quá mạnh; chất sắt từ có tính phi tuyến và hiện tượng từ trễ.`,
      },
      {
        id: 'f-em-4-4',
        name: 'Từ thông, Định luật Faraday–Lenz, Suất điện động động học, Tự cảm, Hỗ cảm & Năng lượng từ',
        latex: String.raw`\Phi = \int_S \vec{B}\cdot\mathrm{d}\vec{S} \quad ; \quad e_c = -\dv{\Phi}{t} \quad ; \quad W_m = \frac{1}{2}L I^2 \quad ; \quad w_m = \frac{B^2}{2\mu_r\mu_0} = \frac{1}{2}\vec{B}\cdot\vec{H}`,
        corollaries: [
          {
            label: String.raw`Suất điện động cảm ứng động học (thanh dẫn dài $\ell$ chuyển động vận tốc $\vec{v}$ trong $\vec{B}$)`,
            latex: String.raw`e_{\text{động}} = \int (\vec{v}\times\vec{B})\cdot\mathrm{d}\vec{\ell} \xrightarrow{\text{thanh thẳng đều}} |e_{\text{động}}| = B\ell v\sin\theta`,
          },
          {
            label: String.raw`Tự cảm (ống dây dài), Hỗ cảm giữa 2 mạch & Năng lượng từ hệ 2 cuộn cảm`,
            latex: String.raw`e_{\text{tc}} = -L\dv{I}{t}, \quad L_{\text{ống}} = \mu_r\mu_0\frac{N^2 S}{\ell} \quad ; \quad e_{21} = -M\dv{I_1}{t}, \quad M = k\sqrt{L_1 L_2} \quad (0 \le k \le 1)`,
          },
        ],
        variables: [
          { symbol: String.raw`\Phi`, meaning: 'Từ thông gửi qua diện tích mặt $S$', unit: 'Wb (Weber)' },
          { symbol: String.raw`L, M`, meaning: 'Độ tự cảm của cuộn dây và hệ số hỗ cảm giữa hai mạch', unit: 'H (Henry)' },
          { symbol: String.raw`w_m`, meaning: 'Mật độ năng lượng từ trường trên 1 đơn vị thể tích', unit: 'J/m³' },
        ],
        applicableCondition: String.raw`Định luật Faraday–Lenz đúng tổng quát cho mọi mạch kín; công thức $L_{\text{ống}}$ giả thiết ống dây rất dài ($\ell \gg R$) và lõi tuyến tính không bão hòa từ.`,
      },
    ],
    applicableConditions: [
      String.raw`Trong máy gia tốc cyclotron cổ điển, chu kì quay $T_c = \frac{2\pi m}{|q|B}$ không phụ thuộc vận tốc nên tần số nguồn xoay chiều giữ cố định; khi năng lượng tăng cao ($v \sim c$), $m$ tăng theo $\gamma$ buộc phải dùng Synchrotron.`,
    ],
    pitfalls: [
      String.raw`Nhầm lẫn giữa $\vec{B}$ (cảm ứng từ, đơn vị Tesla) và $\vec{H}$ (cường độ từ trường, đơn vị A/m): trong chân không chúng liên hệ đơn giản $\vec{B} = \mu_0\vec{H}$, nhưng trong nam châm vĩnh cửu $\vec{H}$ có thể ngược chiều $\vec{B}$!`,
    ],
    examples: [
      {
        id: 'ex-em-4-1',
        title: 'Bán kính quỹ đạo Larmor và tần số cyclotron của proton',
        problem: String.raw`Một proton ($m_p = 1,67\times 10^{-27}\unit{kg}$, $q = 1,60\times 10^{-19}\unit{C}$) bay vuông góc vào từ trường đều $B = 0,5\unit{T}$ với tốc độ $v = 2,0\times 10^6\unit{m/s}$. Tính bán kính quỹ đạo tròn $R$ và tần số cyclotron $f_c$.`,
        solution: String.raw`1) Bán kính quỹ đạo Larmor:
$$R = \frac{m_p v}{q B} = \frac{1,67\times 10^{-27} \cdot 2,0\times 10^6}{1,60\times 10^{-19} \cdot 0,5} \approx 0,0418\unit{m} = 4,18\unit{cm}.$$
2) Tần số cyclotron:
$$f_c = \frac{q B}{2\pi m_p} = \frac{1,60\times 10^{-19} \cdot 0,5}{2\pi \cdot 1,67\times 10^{-27}} \approx 7,62\times 10^6\unit{Hz} = 7,62\unit{MHz}.$$`,
        answer: String.raw`$R \approx 4,18\unit{cm}$, $f_c \approx 7,62\unit{MHz}$`,
      },
    ],
    relatedTopic: 'Từ trường',
    tags: ['lực lorentz', 'cyclotron', 'biot-savart', 'helmholtz', 'vật liệu từ', 'faraday', 'tự cảm', 'hỗ cảm'],
  },

  // =========================================================================
  // NHÓM 5: ĐIỆN ĐỘNG LỰC HỌC & SÓNG ĐIỆN TỪ
  // =========================================================================
  {
    id: 'enc-em-5-dien-dong-luc-hoc',
    grade: 12,
    domainId: 'electromagnetism',
    level: 'modern',
    chapterId: 'enc-em-c5',
    chapterTitle: 'Điện từ học 5 · Phương trình Maxwell, Ống dẫn sóng & Bức xạ điện từ',
    title: 'Điện động lực học: 4 PT Maxwell (Vi phân/Tích phân/Tensor F^{μν}), LC Thomson, Skin Depth, Waveguide, Larmor & Liénard–Wiechert',
    summary: String.raw`Toàn bộ Điện động lực học kinh điển và tương đối tính: dòng điện dịch, hệ 4 phương trình Maxwell (chân không & môi trường; tích phân, vi phân và hiệp biến tensor $F^{\mu\nu}$), mạch dao động LC (Thomson), phương trình sóng điện từ, vectơ Poynting & áp suất bức xạ, độ sâu lớp vỏ (skin depth), ống dẫn sóng, công thức Larmor, bức xạ lưỡng cực điện và thế trễ Liénard–Wiechert.`,
    keyPoints: [
      String.raw`Dòng điện dịch $\vec{J}_d = \pdv{\vec{D}}{t}$ của Maxwell hoàn thiện tính tương thích với bảo toàn điện tích và tiên đoán trực tiếp sự tồn tại của sóng điện từ tốc độ $c = 1/\sqrt{\varepsilon_0\mu_0}$.`,
      String.raw`Trong không–thời gian Minkowski 4 chiều, toàn bộ 4 phương trình Maxwell rút gọn tuyệt đẹp còn đúng 2 phương trình tensor hiệp biến Lorentz đối với tensor trường $F^{\mu\nu}$.`,
      String.raw`Trong vật dẫn điện ở tần số cao, sóng điện từ suy giảm theo hàm mũ trong lớp bề mặt có độ dày đặc trưng là độ sâu lớp vỏ (skin depth) $\delta = \sqrt{\frac{2}{\mu\sigma\omega}}$.`,
      String.raw`Mọi điện tích chuyển động có GIA TỐC đều phát ra bức xạ điện từ mang năng lượng ra vô cùng theo công thức Larmor; điện tích chuyển động thẳng đều không bức xạ trong chân không.`,
    ],
    formulas: [
      {
        id: 'f-em-5-1',
        name: 'Hệ 4 Phương trình Maxwell (Vi phân, Tích phân — Chân không & Môi trường) & Tensor F^{μν}',
        latex: String.raw`\begin{aligned} \nabla\cdot\vec{D} &= \rho_f & \oint_S \vec{D}\cdot\mathrm{d}\vec{S} &= Q_f \\ \nabla\cdot\vec{B} &= 0 & \oint_S \vec{B}\cdot\mathrm{d}\vec{S} &= 0 \\ \nabla\times\vec{E} &= -\pdv{\vec{B}}{t} & \oint_C \vec{E}\cdot\mathrm{d}\vec{\ell} &= -\dv{\Phi_B}{t} \\ \nabla\times\vec{H} &= \vec{J}_f + \pdv{\vec{D}}{t} & \oint_C \vec{H}\cdot\mathrm{d}\vec{\ell} &= I_f + \dv{\Phi_D}{t} \end{aligned}`,
        corollaries: [
          {
            label: String.raw`Dòng điện dịch Maxwell $\vec{J}_d$ & Dạng chân không ($\vec{D}=\varepsilon_0\vec{E}, \vec{B}=\mu_0\vec{H}$)`,
            latex: String.raw`\vec{J}_d = \pdv{\vec{D}}{t} = \varepsilon_0\pdv{\vec{E}}{t} \quad ; \quad \nabla\times\vec{B} = \mu_0\vec{J} + \mu_0\varepsilon_0\pdv{\vec{E}}{t}`,
          },
          {
            label: String.raw`Dạng hiệp biến tương đối tính với Tensor trường điện từ $F^{\mu\nu} = \partial^\mu A^\nu - \partial^\nu A^\mu$`,
            latex: String.raw`\partial_\mu F^{\mu\nu} = \mu_0 J^\nu \quad ; \quad \partial_\lambda F_{\mu\nu} + \partial_\mu F_{\nu\lambda} + \partial_\nu F_{\lambda\mu} = 0`,
          },
        ],
        variables: [
          { symbol: String.raw`\vec{J}_d`, meaning: 'Mật độ dòng điện dịch Maxwell', unit: 'A/m²' },
          { symbol: String.raw`F^{\mu\nu}, J^\nu`, meaning: 'Tensor phản đối xứng trường điện từ 4×4 và 4-vectơ mật độ dòng điện', unit: 'T (hoặc V/m) ; A/m²' },
        ],
        applicableCondition: String.raw`Chính xác tuyệt đối trong toàn bộ miền cổ điển và tương đối tính; ở quy mô đơn photon hoặc trường siêu mạnh gần giới hạn Schwinger cần Điện động lực học lượng tử (QED).`,
      },
      {
        id: 'f-em-5-2',
        name: 'Mạch dao động LC (Thomson), Phương trình Sóng điện từ, Poynting & Áp suất bức xạ',
        latex: String.raw`\nabla^2\vec{E} = \mu_0\varepsilon_0\frac{\partial^2\vec{E}}{\partial t^2} \quad ; \quad c = \frac{1}{\sqrt{\varepsilon_0\mu_0}} \quad ; \quad \frac{E}{B} = c \quad ; \quad \vec{S} = \frac{1}{\mu_0}(\vec{E}\times\vec{B}) = \vec{E}\times\vec{H}`,
        corollaries: [
          {
            label: String.raw`Mạch dao động điện từ LC (Công thức Thomson) & Năng lượng điện từ`,
            latex: String.raw`T = 2\pi\sqrt{L C}, \quad f = \frac{1}{2\pi\sqrt{L C}}, \quad \lambda = 2\pi c\sqrt{L C} \quad ; \quad W = \frac{1}{2}C U_0^2 = \frac{1}{2}L I_0^2`,
          },
          {
            label: String.raw`Trở kháng sóng chân không $Z_0$, Cường độ trung bình $I$ & Áp suất bức xạ $p_{\text{rad}}$`,
            latex: String.raw`Z_0 = \sqrt{\frac{\mu_0}{\varepsilon_0}} \approx 376,7\unit{\Omega} \quad ; \quad I = \langle S \rangle = \frac{E_0 B_0}{2\mu_0} = \frac{E_0^2}{2 Z_0} \quad ; \quad p_{\text{rad}} = \frac{(1 + R)I}{c}`,
          },
        ],
        variables: [
          { symbol: String.raw`\vec{S}`, meaning: 'Vectơ Poynting (mật độ thông lượng năng lượng điện từ)', unit: 'W/m²' },
          { symbol: String.raw`Z_0`, meaning: 'Trở kháng đặc trưng của không gian tự do', unit: 'Ω' },
        ],
        applicableCondition: String.raw`Quan hệ $E/B = c$ và $I = E_0^2/(2Z_0)$ áp dụng cho sóng điện từ phẳng truyền trong chân không (trong điện môi đẳng hướng thay $c \to c/n$, $Z_0 \to Z_0/n$).`,
      },
      {
        id: 'f-em-5-3',
        name: 'Độ sâu lớp vỏ (Skin Depth) & Ống dẫn sóng chữ nhật (Waveguide)',
        latex: String.raw`\delta = \sqrt{\frac{2}{\mu\sigma\omega}} = \frac{1}{\sqrt{\pi f\mu\sigma}} \quad ; \quad \omega_{c, mn} = c\sqrt{\left(\frac{m\pi}{a}\right)^2 + \left(\frac{n\pi}{b}\right)^2}`,
        corollaries: [
          {
            label: String.raw`Hệ thức tán sắc, Vận tốc pha $v_p$ và Vận tốc nhóm $v_g$ trong ống dẫn sóng rỗng`,
            latex: String.raw`k_z = \frac{1}{c}\sqrt{\omega^2 - \omega_c^2} \quad ; \quad v_p = \frac{c}{\sqrt{1 - (\omega_c/\omega)^2}} > c, \quad v_g = c\sqrt{1 - (\omega_c/\omega)^2} < c, \quad v_p v_g = c^2`,
          },
        ],
        variables: [
          { symbol: String.raw`\delta`, meaning: 'Độ sâu lớp vỏ (tại độ sâu $\\delta$, biên độ trường giảm đi $e$ lần)', unit: 'm' },
          { symbol: String.raw`a, b`, meaning: 'Hai kích thước tiết diện ống dẫn sóng hình chữ nhật ($a > b$, mode cơ bản $\\text{TE}_{10}$)', unit: 'm' },
          { symbol: String.raw`\omega_c`, meaning: 'Tần số góc cắt (chỉ các sóng có $\\omega > \\omega_c$ mới truyền được)', unit: 'rad/s' },
        ],
        applicableCondition: String.raw`Công thức $\delta$ áp dụng cho vật dẫn tốt ($\sigma \gg \omega\varepsilon$); ống dẫn sóng rỗng giả thiết thành kim loại dẫn điện hoàn hảo ($\sigma \to \infty$).`,
      },
      {
        id: 'f-em-5-4',
        name: 'Công thức Larmor, Bức xạ lưỡng cực điện & Thế trễ Liénard–Wiechert',
        latex: String.raw`\mathcal{P}_{\text{Larmor}} = \frac{q^2 a^2}{6\pi\varepsilon_0 c^3} \quad ; \quad \langle\mathcal{P}_{\text{lưỡng cực}}\rangle = \frac{\mu_0 p_0^2 \omega^4}{12\pi c} = \frac{p_0^2\omega^4}{12\pi\varepsilon_0 c^3}`,
        corollaries: [
          {
            label: String.raw`Mở rộng tương đối tính Liénard (bức xạ Synchrotron với $\gamma = (1 - \beta^2)^{-1/2}$)`,
            latex: String.raw`\mathcal{P}_{\text{Liénard}} = \frac{q^2\gamma^6}{6\pi\varepsilon_0 c^3}\left(a^2 - |\vec{\beta}\times\vec{a}|^2\right)`,
          },
          {
            label: String.raw`Thế trễ Liénard–Wiechert của điện tích điểm chuyển động với $\vec{\beta} = \vec{v}/c$ tại thời điểm trễ $t_r = t - R/c$`,
            latex: String.raw`\varphi(\vec{r}, t) = \frac{1}{4\pi\varepsilon_0}\left[\frac{q}{(1 - \hat{n}\cdot\vec{\beta})R}\right]_{t_r} \quad ; \quad \vec{A}(\vec{r}, t) = \left[\frac{\vec{\beta}}{c}\varphi(\vec{r}, t)\right]_{t_r}`,
          },
        ],
        variables: [
          { symbol: String.raw`a`, meaning: 'Độ lớn gia tốc của hạt mang điện tích $q$', unit: 'm/s²' },
          { symbol: String.raw`p_0, \omega`, meaning: 'Biên độ mômen lưỡng cực điện dao động điều hòa và tần số góc', unit: 'C·m ; rad/s' },
          { symbol: String.raw`t_r, \hat{n}`, meaning: 'Thời điểm trễ (retarded time) và vectơ đơn vị từ nguồn tới điểm quan sát', unit: 's ; —' },
        ],
        applicableCondition: String.raw`Larmor đúng cho hạt phi tương đối tính ($v \ll c$); bức xạ lưỡng cực đúng trong vùng trường xa ($r \gg \lambda \gg d$); Liénard–Wiechert đúng chính xác cho điện tích điểm ở mọi tốc độ $v < c$.`,
      },
    ],
    applicableConditions: [
      String.raw`Trong ống dẫn sóng, dù vận tốc pha $v_p > c$, nhưng năng lượng và tín hiệu truyền với vận tốc nhóm $v_g < c$ nên hoàn toàn không vi phạm thuyết tương đối hẹp.`,
    ],
    pitfalls: [
      String.raw`Công suất bức xạ lưỡng cực điện tỉ lệ với LŨY THỪA BẬC 4 của tần số ($\omega^4 \propto 1/\lambda^4$) — đây là nguyên nhân ánh sáng xanh bước sóng ngắn bị phân tử khí quyển tán xạ mạnh hơn nhiều ánh sáng đỏ (tán xạ Rayleigh).`,
    ],
    examples: [
      {
        id: 'ex-em-5-1',
        title: 'Độ sâu lớp vỏ (Skin depth) của dây đồng ở tần số 50 Hz và 1 GHz',
        problem: String.raw`Đồng có độ dẫn điện $\sigma = 5,8\times 10^7\unit{S/m}$ và $\mu \approx \mu_0 = 4\pi\times 10^{-7}\unit{H/m}$. Tính độ sâu lớp vỏ $\delta$ của dòng điện trong đồng ở tần số lưới điện $f_1 = 50\unit{Hz}$ và tần số vi sóng $f_2 = 1\unit{GHz}$.`,
        solution: String.raw`Áp dụng $\delta = \frac{1}{\sqrt{\pi f \mu \sigma}}$:
1) Tại $f_1 = 50\unit{Hz}$:
$$\delta_1 = \frac{1}{\sqrt{\pi \cdot 50 \cdot 4\pi\times 10^{-7} \cdot 5,8\times 10^7}} \approx 9,35\times 10^{-3}\unit{m} = 9,35\unit{mm}.$$
2) Tại $f_2 = 10^9\unit{Hz}$ (tần số tăng $2\times 10^7$ lần nên $\delta$ giảm $\sqrt{2\times 10^7} \approx 4472$ lần):
$$\delta_2 \approx \frac{9,35\unit{mm}}{4472} \approx 2,09\unit{\mu m}.$$`,
        answer: String.raw`$\delta(50\unit{Hz}) \approx 9,35\unit{mm}$, $\delta(1\unit{GHz}) \approx 2,09\unit{\mu m}$`,
      },
    ],
    relatedTopic: 'Từ trường',
    tags: ['maxwell', 'tensor điện từ', 'sóng điện từ', 'poynting', 'skin depth', 'ống dẫn sóng', 'larmor', 'liénard-wiechert'],
  },
];
