import type { Lesson } from '../../types';

/**
 * Từ điển Công thức Nhiệt động lực học & Vật lí Thống kê (THPT GDPT 2018 → IPhO → Đại học)
 * Toàn bộ công thức LaTeX dùng String.raw và được kiểm duyệt nghiêm ngặt bởi scripts/audit-katex.mjs.
 * Gồm 6 đại nhóm đầy đủ:
 *  1. Nhiệt học cơ sở & Chuyển thể (Thang nhiệt độ, Nở nhiệt, Nhiệt lượng, Cân bằng nhiệt, Nóng chảy/Hóa hơi, Độ ẩm)
 *  2. Khí lí tưởng, Khí thực & Động học phân tử (Boyle/Charles/Gay-Lussac/Dalton, Clapeyron–Mendeleev, Van der Waals, Virial, ĐHPT, Phân bố đều, Maxwell–Boltzmann, Khí áp, Quãng đường tự do, Truyền tải Fick/Độ nhớt/Dẫn nhiệt)
 *  3. Các nguyên lí & Quá trình nhiệt động (Nguyên lí 0–1–2–3, Quy ước dấu THPT & Quốc tế, Mayer, 5 quá trình gồm Poisson & Đa biến)
 *  4. Chu trình nhiệt & Thế nhiệt động (Carnot, Otto, Diesel, Rankine, COP, Entropy Clausius/Boltzmann/Gibbs, 4 thế U/H/F/G, 4 hệ thức Maxwell, Clapeyron/Clausius–Clapeyron, Joule–Thomson)
 *  5. Truyền nhiệt & Bức xạ nhiệt (Fourier, Phương trình truyền nhiệt, Đối lưu Newton, Stefan–Boltzmann, Wien, Planck, Kirchhoff)
 *  6. Vật lí thống kê (Tổng trạng thái Z / Ξ, Liên hệ F/U/S/p, Thống kê MB/FD/BE, BEC, Nhiệt dung Einstein & Debye T³, Mô hình Ising)
 */
export const THERMODYNAMICS_ENCYCLOPEDIA_LESSONS: Lesson[] = [
  // =========================================================================
  // NHÓM 1: NHIỆT HỌC CƠ SỞ & CHUYỂN THỂ
  // =========================================================================
  {
    id: 'enc-td-1-nhiet-hoc-co-so',
    grade: 12,
    domainId: 'thermodynamics-statmech',
    level: 'thpt',
    chapterId: 'enc-td-c1',
    chapterTitle: 'Nhiệt học 1 · Nhiệt độ, Sự nở vì nhiệt, Chuyển thể & Độ ẩm',
    title: 'Nhiệt học cơ sở & Chuyển thể: Thang nhiệt độ, Nở nhiệt, Cân bằng nhiệt, Chuyển pha & Độ ẩm',
    summary: String.raw`Hệ thống toàn bộ kiến thức nền tảng của Vật lí nhiệt: quy đổi thang nhiệt độ Celsius–Kelvin–Fahrenheit, sự nở dài–nở diện tích–nở khối của vật rắn và chất lỏng, nhiệt lượng thu/tỏa, phương trình cân bằng nhiệt, nhiệt nóng chảy riêng, nhiệt hóa hơi riêng và độ ẩm không khí.`,
    keyPoints: [
      String.raw`Thang nhiệt độ tuyệt đối Kelvin (SI) có độ lớn 1 độ chia bằng đúng $1\degree\text{C}$, nhưng gốc $0\unit{K}$ ứng với $-273,15\degree\text{C}$ (nhiệt độ thấp nhất tự nhiên).`,
      String.raw`Trong quá trình nóng chảy hoặc sôi của chất kết tinh nguyên chất ở áp suất không đổi, nhiệt độ của chất KHÔNG ĐỔI dù vẫn tiếp tục nhận nhiệt lượng.`,
      String.raw`Độ ẩm tương đối $f$ phản ánh mức độ gần bão hòa của hơi nước trong không khí; khi làm lạnh không khí đến nhiệt độ điểm sương thì $f = 100\%$ và hơi nước bắt đầu ngưng tụ.`,
    ],
    formulas: [
      {
        id: 'f-td-1-1',
        name: 'Chuyển đổi Thang nhiệt độ (Celsius, Kelvin, Fahrenheit)',
        latex: String.raw`T(\text{K}) = t(\degree\text{C}) + 273,15 \quad ; \quad t(\degree\text{F}) = \frac{9}{5}\,t(\degree\text{C}) + 32`,
        corollaries: [
          {
            label: String.raw`Độ biến thiên nhiệt độ giữa ba thang đo`,
            latex: String.raw`\Delta T(\text{K}) = \Delta t(\degree\text{C}) = \frac{5}{9}\,\Delta t(\degree\text{F})`,
          },
        ],
        variables: [
          { symbol: String.raw`T`, meaning: 'Nhiệt độ tuyệt đối trong thang Kelvin (chuẩn SI)', unit: 'K' },
          { symbol: String.raw`t(\degree\text{C}), t(\degree\text{F})`, meaning: 'Nhiệt độ theo thang Celsius và thang Fahrenheit', unit: '°C ; °F' },
        ],
        applicableCondition: String.raw`Trong tính toán phổ thông THPT thường lấy gần đúng $T(\text{K}) \approx t(\degree\text{C}) + 273$; trong chuẩn đo lường SI 2019 dùng chính xác $273,15$.`,
      },
      {
        id: 'f-td-1-2',
        name: 'Sự nở vì nhiệt: Nở dài, Nở diện tích & Nở khối',
        latex: String.raw`\Delta\ell = \alpha\ell_0\Delta T \quad ; \quad \Delta S = 2\alpha S_0\Delta T \quad ; \quad \Delta V = \beta V_0\Delta T \quad (\beta \approx 3\alpha)`,
        corollaries: [
          {
            label: String.raw`Chiều dài, thể tích & khối lượng riêng theo độ biến thiên nhiệt độ $\Delta T$`,
            latex: String.raw`\ell = \ell_0(1 + \alpha\Delta T) \quad ; \quad V = V_0(1 + \beta\Delta T) \quad ; \quad \rho = \frac{\rho_0}{1 + \beta\Delta T} \approx \rho_0(1 - \beta\Delta T)`,
          },
        ],
        variables: [
          { symbol: String.raw`\alpha, \beta`, meaning: 'Hệ số nở dài và hệ số nở khối của vật liệu', unit: 'K⁻¹' },
          { symbol: String.raw`\ell_0, S_0, V_0`, meaning: 'Chiều dài, diện tích và thể tích ban đầu ở nhiệt độ $T_0$', unit: 'm ; m² ; m³' },
        ],
        applicableCondition: String.raw`Vật liệu đẳng hướng, khoảng biến thiên nhiệt độ $\Delta T$ nhỏ ($\alpha|\Delta T| \ll 1$) và không xảy ra chuyển pha cấu trúc tinh thể.`,
      },
      {
        id: 'f-td-1-3',
        name: 'Nhiệt lượng thu/tỏa, Cân bằng nhiệt & Chuyển thể (Nóng chảy / Hóa hơi)',
        latex: String.raw`Q = m c \Delta T \quad ; \quad Q_{\text{nc}} = \lambda m \quad ; \quad Q_{\text{hh}} = L m \quad ; \quad \sum Q_{\text{tỏa}} = \sum Q_{\text{thu}}`,
        corollaries: [
          {
            label: String.raw`Dạng đại số tổng quát của phương trình cân bằng nhiệt hệ cô lập`,
            latex: String.raw`\sum_{i} m_i c_i (T_{\text{cb}} - T_i) + \sum Q_{\text{chuyển thể}} = 0`,
          },
        ],
        variables: [
          { symbol: String.raw`c`, meaning: String.raw`Nhiệt dung riêng (nước lỏng: $c \approx 4180\text{–}4200$)`, unit: 'J/(kg·K)' },
          { symbol: String.raw`\lambda, L`, meaning: String.raw`Nhiệt nóng chảy riêng (nước đá: $3,34\times 10^5$) và nhiệt hóa hơi riêng (nước $100\degree\text{C}$: $2,26\times 10^6$)`, unit: 'J/kg' },
        ],
        applicableCondition: String.raw`$Q = mc\Delta T$ áp dụng trong một pha duy nhất với $c$ không đổi; $Q_{\text{nc}}, Q_{\text{hh}}$ áp dụng tại đúng nhiệt độ nóng chảy/sôi ở áp suất xác định; cân bằng nhiệt yêu cầu hệ cô lập nhiệt.`,
      },
      {
        id: 'f-td-1-4',
        name: 'Độ ẩm tuyệt đối, Độ ẩm cực đại & Độ ẩm tương đối của không khí',
        latex: String.raw`a = \rho_{\text{hơi}} = \frac{m_{\text{hơi}}}{V} \quad ; \quad f = \frac{a}{A}\cdot 100\% \approx \frac{p_{\text{hơi}}}{p_{\text{bh}}(T)}\cdot 100\%`,
        corollaries: [
          {
            label: String.raw`Liên hệ giữa độ ẩm tuyệt đối $a$ và áp suất riêng phần hơi nước $p_{\text{hơi}}$`,
            latex: String.raw`a = \frac{p_{\text{hơi}} M_{\text{H}_2\text{O}}}{R T}`,
          },
        ],
        variables: [
          { symbol: String.raw`a, A`, meaning: 'Độ ẩm tuyệt đối và độ ẩm cực đại (khối lượng riêng hơi nước bão hòa ở nhiệt độ $T$)', unit: 'kg/m³ (hoặc g/m³)' },
          { symbol: String.raw`f`, meaning: 'Độ ẩm tương đối (tỉ đối) của không khí', unit: '%' },
        ],
        applicableCondition: String.raw`Xấp xỉ $a/A \approx p_{\text{hơi}}/p_{\text{bh}}$ coi hơi nước trong khí quyển gần đúng là khí lí tưởng ở nhiệt độ thường.`,
      },
    ],
    applicableConditions: [
      String.raw`Nước có hiện tượng dị thường nhiệt trong khoảng $0\degree\text{C} \to 4\degree\text{C}$ (nóng lên lại co thể tích, khối lượng riêng đạt cực đại tại $4\degree\text{C}$).`,
    ],
    pitfalls: [
      String.raw`Trong bài toán pha trộn nước đá vào nước nóng, cần kiểm tra xem nhiệt lượng nước nóng tỏa ra khi hạ về $0\degree\text{C}$ có ĐỦ làm tan hết nước đá hay không trước khi đặt $T_{\text{cb}} > 0\degree\text{C}$.`,
    ],
    examples: [
      {
        id: 'ex-td-1-1',
        title: 'Thả nước đá 0°C vào nước nóng',
        problem: String.raw`Thả $m_1 = 0,2\unit{kg}$ nước đá ở $0\degree\text{C}$ vào $m_2 = 1,0\unit{kg}$ nước ở $50\degree\text{C}$ trong bình cách nhiệt. Lấy $c = 4200\unit{J/(kg\cdot K)}$, $\lambda = 3,36\times 10^5\unit{J/kg}$. Tính nhiệt độ cân bằng $t_{\text{cb}}$.`,
        solution: String.raw`Nhiệt lượng cần làm tan hết nước đá: $Q_{\text{nc}} = \lambda m_1 = 3,36\times 10^5 \cdot 0,2 = 67\,200\unit{J}$.
Nhiệt lượng tối đa nước nóng tỏa ra khi hạ về $0\degree\text{C}$: $Q_{\max} = m_2 c(50 - 0) = 1,0 \cdot 4200 \cdot 50 = 210\,000\unit{J} > Q_{\text{nc}}$, nên đá tan hoàn toàn.
Phương trình cân bằng nhiệt:
$$\lambda m_1 + m_1 c(t_{\text{cb}} - 0) = m_2 c(50 - t_{\text{cb}}) \Rightarrow 67\,200 + 840\,t_{\text{cb}} = 210\,000 - 4200\,t_{\text{cb}}$$
$$\Rightarrow 5040\,t_{\text{cb}} = 142\,800 \Rightarrow t_{\text{cb}} \approx 28,33\degree\text{C}.$$`,
        answer: String.raw`$t_{\text{cb}} \approx 28,33\degree\text{C}$`,
      },
    ],
    relatedTopic: 'Vật lí nhiệt',
    tags: ['nhiệt độ', 'nở nhiệt', 'cân bằng nhiệt', 'nóng chảy', 'hóa hơi', 'độ ẩm'],
  },

  // =========================================================================
  // NHÓM 2: KHÍ LÍ TƯỞNG, KHÍ THỰC & ĐỘNG HỌC PHÂN TỬ
  // =========================================================================
  {
    id: 'enc-td-2-khi-dong-hoc-phan-tu',
    grade: 12,
    domainId: 'thermodynamics-statmech',
    level: 'olympiad',
    chapterId: 'enc-td-c2',
    chapterTitle: 'Nhiệt học 2 · Khí lí tưởng, Khí thực & Thuyết Động học phân tử',
    title: 'Khí lí tưởng, Van der Waals, Virial, Phân bố Maxwell–Boltzmann & Hiện tượng truyền tải',
    summary: String.raw`Phủ trọn bộ phương trình trạng thái khí (Boyle–Mariotte, Charles, Gay-Lussac, Dalton, Clapeyron–Mendeleev, Van der Waals & thông số tới hạn, phương trình Virial) cùng thuyết động học phân tử (phân bố đều bậc tự do, phân bố vận tốc Maxwell–Boltzmann, khí áp Boltzmann, quãng đường tự do trung bình và 3 định luật truyền tải Fick–Độ nhớt–Dẫn nhiệt).`,
    keyPoints: [
      String.raw`Phương trình trạng thái khí lí tưởng $pV = nRT = Nk_B T$ gộp trọn ba định luật thực nghiệm Boyle–Mariotte, Charles và Gay-Lussac.`,
      String.raw`Phương trình Van der Waals hiệu chỉnh hai yếu tố bỏ qua ở khí lí tưởng: thể tích riêng của phân tử ($-nb$) và lực hút nội phân tử ($+a n^2/V^2$), giải thích được hiện tượng hóa lỏng và điểm tới hạn.`,
      String.raw`Định lí phân bố đều năng lượng: ở trạng thái cân bằng nhiệt, mỗi bậc tự do bậc hai đóng góp trung bình $\frac{1}{2}k_B T$ vào nội năng phân tử.`,
      String.raw`Ba hiện tượng truyền tải trong chất khí (khuếch tán khối lượng, độ nhớt động lượng, dẫn nhiệt năng lượng) đều có hệ số tỉ lệ với tích $\bar{v}\bar{\lambda}$.`,
    ],
    formulas: [
      {
        id: 'f-td-2-1',
        name: 'Các định luật Khí lí tưởng, Định luật Dalton & Phương trình Clapeyron–Mendeleev',
        latex: String.raw`p V = n R T = \frac{m}{M}R T = N k_B T \quad ; \quad p = n_0 k_B T \quad ; \quad p_{\text{hỗn hợp}} = \sum_{i} p_i`,
        corollaries: [
          {
            label: String.raw`Ba đẳng quá trình kinh điển (Boyle–Mariotte, Charles, Gay-Lussac) & Phương trình liên hệ`,
            latex: String.raw`\frac{p_1 V_1}{T_1} = \frac{p_2 V_2}{T_2} \implies \begin{cases} T = \text{const (Boyle)}: & p_1 V_1 = p_2 V_2 \\ p = \text{const (Charles)}: & V_1/T_1 = V_2/T_2 \\ V = \text{const (Gay-Lussac)}: & p_1/T_1 = p_2/T_2 \end{cases}`,
          },
        ],
        variables: [
          { symbol: String.raw`p, V, T`, meaning: 'Áp suất, thể tích và nhiệt độ tuyệt đối của khối khí', unit: 'Pa ; m³ ; K' },
          { symbol: String.raw`n, N, n_0`, meaning: String.raw`Số mol, tổng số phân tử và mật độ phân tử ($n_0 = N/V$)`, unit: 'mol ; — ; m⁻³' },
          { symbol: String.raw`R, k_B`, meaning: String.raw`Hằng số khí ($8,314\unit{J/(mol\cdot K)}$) và Boltzmann ($1,381\times 10^{-23}$)`, unit: 'J/(mol·K) ; J/K' },
        ],
        applicableCondition: String.raw`Khí loãng (áp suất thấp, nhiệt độ cao hơn nhiều nhiệt độ hóa lỏng), kích thước phân tử và tương tác hút giữa chúng không đáng kể; hỗn hợp khí trong định luật Dalton không phản ứng hóa học với nhau.`,
      },
      {
        id: 'f-td-2-2',
        name: 'Khí thực: Phương trình Van der Waals, Thông số tới hạn & Phương trình Virial',
        latex: String.raw`\left(p + a\frac{n^2}{V^2}\right)(V - n b) = n R T \quad ; \quad \frac{p V_m}{R T} = 1 + \frac{B(T)}{V_m} + \frac{C(T)}{V_m^2} + \dots`,
        corollaries: [
          {
            label: String.raw`Các thông số điểm tới hạn ($V_c, p_c, T_c$) & Định luật các trạng thái tương ứng (Van der Waals)`,
            latex: String.raw`V_{m,c} = 3 b \quad ; \quad p_c = \frac{a}{27 b^2} \quad ; \quad T_c = \frac{8 a}{27 R b} \quad ; \quad Z_c = \frac{p_c V_{m,c}}{R T_c} = \frac{3}{8}`,
          },
          {
            label: String.raw`Hệ số Virial bậc hai theo mô hình Van der Waals & Nhiệt độ Boyle $T_B$`,
            latex: String.raw`B(T) = b - \frac{a}{R T} \quad ; \quad T_B = \frac{a}{R b} = \frac{27}{8}T_c`,
          },
        ],
        variables: [
          { symbol: String.raw`a, b`, meaning: 'Hai hằng số Van der Waals đặc trưng lực hút và thể tích loại trừ của 1 mol khí thực', unit: 'Pa·m⁶/mol² ; m³/mol' },
          { symbol: String.raw`V_m`, meaning: 'Thể tích mol của chất khí ($V_m = V/n$)', unit: 'm³/mol' },
          { symbol: String.raw`B(T), C(T)`, meaning: 'Các hệ số Virial bậc hai, bậc ba (phụ thuộc bản chất khí và nhiệt độ)', unit: 'm³/mol ; m⁶/mol²' },
        ],
        applicableCondition: String.raw`Van der Waals là phương trình gần đúng tốt cho khí thực mật độ vừa; khai triển Virial hội tụ nhanh khi mật độ không quá lớn (khí chưa hóa lỏng).`,
      },
      {
        id: 'f-td-2-3',
        name: 'Phương trình cơ bản Thuyết Động học phân tử & Định lí phân bố đều bậc tự do',
        latex: String.raw`p = \frac{1}{3}n_0 m_0 \overline{v^2} = \frac{2}{3}n_0\bar{E}_{\text{đ}} \quad ; \quad \bar{E}_{\text{đ}} = \frac{3}{2}k_B T \quad ; \quad U = \frac{i}{2}n R T`,
        corollaries: [
          {
            label: String.raw`Số bậc tự do $i$ của phân tử khí lí tưởng ở nhiệt độ thường`,
            latex: String.raw`\begin{cases} \text{Đơn nguyên tử (He, Ar)}: & i = 3 \\ \text{Lưỡng nguyên tử cứng (O}_2, \text{N}_2\text{)}: & i = 5 \\ \text{Đa nguyên tử không thẳng hàng (H}_2\text{O, CH}_4\text{)}: & i = 6 \end{cases}`,
          },
        ],
        variables: [
          { symbol: String.raw`m_0, \overline{v^2}`, meaning: 'Khối lượng một phân tử và trung bình bình phương tốc độ chuyển động nhiệt', unit: 'kg ; m²/s²' },
          { symbol: String.raw`i`, meaning: 'Số bậc tự do hoạt động của mỗi phân tử khí', unit: 'không thứ nguyên' },
        ],
        applicableCondition: String.raw`Định lí phân bố đều là kết quả của vật lí thống kê cổ điển ($k_B T \gg \Delta E_{\text{lượng tử}}$); ở nhiệt độ rất thấp các bậc tự do dao động và quay bị "đóng băng" lượng tử.`,
      },
      {
        id: 'f-td-2-4',
        name: 'Phân bố vận tốc Maxwell–Boltzmann & Công thức khí áp Boltzmann',
        latex: String.raw`f(v) = 4\pi\left(\frac{m_0}{2\pi k_B T}\right)^{3/2} v^2 \exp\left(-\frac{m_0 v^2}{2 k_B T}\right) \quad ; \quad n(\vec{r}) = n_0\exp\left(-\frac{U(\vec{r})}{k_B T}\right)`,
        corollaries: [
          {
            label: String.raw`Ba tốc độ đặc trưng: xác suất lớn nhất $v_p$, trung bình $\bar{v}$ & căn quân phương $v_{\text{rms}}$`,
            latex: String.raw`v_p = \sqrt{\frac{2 R T}{M}}, \quad \bar{v} = \sqrt{\frac{8 R T}{\pi M}}, \quad v_{\text{rms}} = \sqrt{\frac{3 R T}{M}} \quad (v_p < \bar{v} < v_{\text{rms}})`,
          },
          {
            label: String.raw`Công thức khí áp Boltzmann (khí quyển đẳng nhiệt trong trọng trường đều $g$)`,
            latex: String.raw`p(z) = p_0 \exp\left(-\frac{M g z}{R T}\right) = p_0 \exp\left(-\frac{m_0 g z}{k_B T}\right)`,
          },
        ],
        variables: [
          { symbol: String.raw`f(v)`, meaning: String.raw`Hàm mật độ xác suất phân bố tốc độ (chuẩn hóa $\int_0^\infty f(v)\,\mathrm{d}v = 1$)`, unit: 's/m' },
          { symbol: String.raw`M`, meaning: String.raw`Khối lượng mol của khí ($M = N_A m_0$)`, unit: 'kg/mol' },
        ],
        applicableCondition: String.raw`Khí cổ điển không suy biến ở trạng thái cân bằng nhiệt động (tốc độ phi tương đối tính $v \ll c$, mật độ loãng).`,
      },
      {
        id: 'f-td-2-5',
        name: 'Quãng đường tự do trung bình & Các định luật truyền tải (Fick, Độ nhớt, Dẫn nhiệt khí)',
        latex: String.raw`\bar{\lambda} = \frac{1}{\sqrt{2}\pi d^2 n_0} = \frac{k_B T}{\sqrt{2}\pi d^2 p} \quad ; \quad \vec{J} = -D\nabla n_0 \quad ; \quad \pdv{n_0}{t} = D\nabla^2 n_0`,
        corollaries: [
          {
            label: String.raw`Hệ số khuếch tán $D$, độ nhớt động lực $\eta$ & hệ số dẫn nhiệt $\kappa$ theo thuyết động học khí`,
            latex: String.raw`D = \frac{1}{3}\bar{v}\bar{\lambda} \quad ; \quad \eta = \frac{1}{3}\rho\bar{v}\bar{\lambda} \quad ; \quad \kappa = \frac{1}{3}\rho c_V \bar{v}\bar{\lambda} = \eta c_V`,
            note: String.raw`Hệ quả bất ngờ của Maxwell: ở áp suất vừa, độ nhớt $\eta$ và độ dẫn nhiệt $\kappa$ của khí KHÔNG phụ thuộc áp suất $p$ (vì $\rho\bar{\lambda} = \text{const}$), chỉ tăng theo $\sqrt{T}$!`,
          },
        ],
        variables: [
          { symbol: String.raw`\bar{\lambda}, d`, meaning: 'Quãng đường tự do trung bình và đường kính hiệu dụng phân tử', unit: 'm ; m' },
          { symbol: String.raw`D, \vec{J}`, meaning: 'Hệ số khuếch tán (Fick) và mật độ dòng hạt khuếch tán', unit: 'm²/s ; m⁻²·s⁻¹' },
          { symbol: String.raw`\eta, \kappa`, meaning: 'Hệ số nhớt và hệ số dẫn nhiệt của chất khí', unit: 'Pa·s ; W/(m·K)' },
        ],
        applicableCondition: String.raw`Chất khí không quá loãng ($\bar{\lambda}$ nhỏ hơn kích thước bình chứa — chế độ thủy động, số Knudsen $\mathrm{Kn} \ll 1$) và không quá đặc ($d \ll \bar{\lambda}$).`,
      },
    ],
    applicableConditions: [
      String.raw`Khi áp suất khí cực thấp (chân không cao, $\bar{\lambda} \gtrsim L$), công thức truyền tải tuyến tính không còn đúng và phải xét dòng chảy phân tử tự do (Knudsen).`,
    ],
    pitfalls: [
      String.raw`Thay sai đơn vị khối lượng mol $M$: trong $v_{\text{rms}} = \sqrt{3RT/M}$, $M$ bắt buộc đổi sang $\text{kg/mol}$ (VD: khí $\text{O}_2$ có $M = 0,032\unit{kg/mol}$, KHÔNG phải $32$).`,
    ],
    examples: [
      {
        id: 'ex-td-2-1',
        title: 'Ba tốc độ đặc trưng của phân tử Nitơ ở nhiệt độ phòng',
        problem: String.raw`Tính tốc độ căn quân phương $v_{\text{rms}}$ và tốc độ có xác suất lớn nhất $v_p$ của phân tử khí Nitơ ($\text{N}_2$, $M = 28\unit{g/mol}$) ở $t = 27\degree\text{C}$. Lấy $R = 8,314\unit{J/(mol\cdot K)}$.`,
        solution: String.raw`Đổi $T = 27 + 273 = 300\unit{K}$ và $M = 0,028\unit{kg/mol}$.
- Tốc độ căn quân phương:
$$v_{\text{rms}} = \sqrt{\frac{3 R T}{M}} = \sqrt{\frac{3 \cdot 8,314 \cdot 300}{0,028}} \approx 517\unit{m/s}.$$
- Tốc độ có xác suất lớn nhất:
$$v_p = \sqrt{\frac{2 R T}{M}} = v_{\text{rms}}\sqrt{\frac{2}{3}} \approx 422\unit{m/s}.$$`,
        answer: String.raw`$v_{\text{rms}} \approx 517\unit{m/s}$, $v_p \approx 422\unit{m/s}$`,
      },
    ],
    relatedTopic: 'Khí lí tưởng',
    tags: ['khí lí tưởng', 'van der waals', 'virial', 'maxwell-boltzmann', 'fick', 'quãng đường tự do'],
  },

  // =========================================================================
  // NHÓM 3: CÁC NGUYÊN LÍ & QUÁ TRÌNH NHIỆT ĐỘNG
  // =========================================================================
  {
    id: 'enc-td-3-nguyen-li-qua-trinh',
    grade: 12,
    domainId: 'thermodynamics-statmech',
    level: 'olympiad',
    chapterId: 'enc-td-c3',
    chapterTitle: 'Nhiệt học 3 · 4 Nguyên lí Nhiệt động & 5 Quá trình Nhiệt động',
    title: 'Nguyên lí 0–1–2–3, Hệ thức Mayer & Công–Nhiệt–Nội năng của 5 Quá trình (gồm Poisson & Đa biến)',
    summary: String.raw`Trình bày chặt chẽ cả 4 nguyên lí nhiệt động lực học (0, 1 — phân biệt rõ quy ước dấu THPT và Quốc tế, 2 Clausius/Kelvin–Planck, 3 Nernst), nhiệt dung mol đẳng tích/đẳng áp, hệ thức Mayer và đầy đủ công thức $W, Q, \Delta U$ cho cả 5 quá trình: đẳng tích, đẳng áp, đẳng nhiệt, đoạn nhiệt Poisson và đa biến.`,
    keyPoints: [
      String.raw`Cẩn trọng quy ước dấu Nguyên lí I: chương trình THPT Việt Nam viết $\Delta U = Q + A$ ($A > 0$ khi hệ NHẬN công), còn tài liệu Đại học/Quốc tế viết $\Delta U = Q - W$ ($W = \int p\,\mathrm{d}V > 0$ khi hệ SINH công, tức $A = -W$).`,
      String.raw`Nội năng $U$ là hàm trạng thái (chỉ phụ thuộc đầu–cuối), còn công $W$ và nhiệt lượng $Q$ là hàm quá trình (phụ thuộc đường đi trên đồ thị $p$–$V$).`,
      String.raw`Hệ thức Mayer $C_p - C_V = R$ phản ánh lượng công phụ thêm $p\Delta V = R\Delta T$ mà 1 mol khí lí tưởng phải sinh ra khi dãn nở đẳng áp.`,
      String.raw`Quá trình đa biến $pV^k = \text{const}$ thống nhất cả 4 quá trình đặc biệt: đẳng áp ($k=0$), đẳng nhiệt ($k=1$), đoạn nhiệt ($k=\gamma$) và đẳng tích ($k \to \infty$).`,
    ],
    formulas: [
      {
        id: 'f-td-3-1',
        name: 'Bốn Nguyên lí Nhiệt động lực học (0, 1, 2, 3) & Quy ước dấu',
        latex: String.raw`\Delta U = Q + A_{\text{nhận}} \ (\text{THPT}) \quad \Longleftrightarrow \quad \Delta U = Q - W_{\text{sinh}} \ \left(W_{\text{sinh}} = \int_{V_1}^{V_2} p\,\mathrm{d}V, \text{ Quốc tế}\right)`,
        corollaries: [
          {
            label: String.raw`Nguyên lí 0 (Cân bằng nhiệt) & Nguyên lí 2 (Clausius, Kelvin–Planck)`,
            latex: String.raw`(A \sim C \ \land \ B \sim C) \implies A \sim B \quad ; \quad \oint\frac{\delta Q}{T} \le 0 \quad (\Delta S_{\text{cô lập}} \ge 0)`,
            note: String.raw`Clausius: nhiệt không tự truyền từ vật lạnh sang vật nóng; Kelvin–Planck: không thể chế tạo động cơ nhiệt hoạt động tuần hoàn biến toàn bộ nhiệt từ một nguồn duy nhất thành công.`,
          },
          {
            label: String.raw`Nguyên lí 3 (Định lí Nernst — Không thể đạt không độ tuyệt đối)`,
            latex: String.raw`\lim_{T \to 0^+} S(T) = S_0 = 0 \quad (\text{tinh thể hoàn hảo không suy biến})`,
          },
        ],
        variables: [
          { symbol: String.raw`\Delta U`, meaning: 'Độ biến thiên nội năng của hệ nhiệt động', unit: 'J' },
          { symbol: String.raw`Q`, meaning: 'Nhiệt lượng hệ nhận vào ($Q > 0$: nhận nhiệt; $Q < 0$: tỏa nhiệt)', unit: 'J' },
          { symbol: String.raw`W_{\text{sinh}}, A_{\text{nhận}}`, meaning: String.raw`Công hệ sinh ra và công hệ nhận vào ($W_{\text{sinh}} = -A_{\text{nhận}}$)`, unit: 'J' },
        ],
        applicableCondition: String.raw`Công thức $W_{\text{sinh}} = \int p\,\mathrm{d}V$ áp dụng cho quá trình chuẩn tĩnh (cân bằng ở mọi trạng thái trung gian); Nguyên lí I đúng cho mọi quá trình kể cả không thuận nghịch.`,
      },
      {
        id: 'f-td-3-2',
        name: 'Nhiệt dung mol đẳng tích/đẳng áp, Hệ thức Mayer & Chỉ số đoạn nhiệt γ',
        latex: String.raw`C_V = \left(\pdv{U_m}{T}\right)_V = \frac{i}{2}R \quad ; \quad C_p - C_V = R \quad ; \quad \gamma = \frac{C_p}{C_V} = 1 + \frac{2}{i}`,
        corollaries: [
          {
            label: String.raw`Giá trị chuẩn của khí lí tưởng đơn, lưỡng và đa nguyên tử`,
            latex: String.raw`\begin{cases} i = 3: & C_V = \frac{3}{2}R,\; C_p = \frac{5}{2}R,\; \gamma = \frac{5}{3} \approx 1,67 \\ i = 5: & C_V = \frac{5}{2}R,\; C_p = \frac{7}{2}R,\; \gamma = \frac{7}{5} = 1,40 \\ i = 6: & C_V = 3R,\; C_p = 4R,\; \gamma = \frac{4}{3} \approx 1,33 \end{cases}`,
          },
        ],
        variables: [
          { symbol: String.raw`C_V, C_p`, meaning: 'Nhiệt dung mol đẳng tích và nhiệt dung mol đẳng áp', unit: 'J/(mol·K)' },
          { symbol: String.raw`\gamma`, meaning: 'Chỉ số đoạn nhiệt (hệ số Poisson)', unit: 'không thứ nguyên' },
        ],
        applicableCondition: String.raw`Hệ thức $C_p - C_V = R$ chính xác cho khí lí tưởng; với chất bất kì (rắn, lỏng, khí thực) dùng dạng tổng quát $C_p - C_V = T V_m \frac{\beta^2}{\kappa_T}$.`,
      },
      {
        id: 'f-td-3-3',
        name: 'Công sinh ra (W), Nhiệt (Q) & Nội năng (ΔU) của 5 Quá trình Nhiệt động',
        latex: String.raw`\Delta U = n C_V \Delta T \quad ; \quad Q = \Delta U + W_{\text{sinh}}`,
        corollaries: [
          {
            label: String.raw`1) Đẳng tích ($V = \text{const}$) & 2) Đẳng áp ($p = \text{const}$)`,
            latex: String.raw`\text{Đẳng tích: } W = 0,\; Q = n C_V\Delta T \quad ; \quad \text{Đẳng áp: } W = p\Delta V = n R\Delta T,\; Q = n C_p\Delta T`,
          },
          {
            label: String.raw`3) Đẳng nhiệt ($T = \text{const}$)`,
            latex: String.raw`\Delta U = 0 \quad ; \quad Q = W = n R T\ln\left(\frac{V_2}{V_1}\right) = n R T\ln\left(\frac{p_1}{p_2}\right)`,
          },
          {
            label: String.raw`4) Đoạn nhiệt thuận nghịch — Phương trình Poisson ($Q = 0$)`,
            latex: String.raw`p V^\gamma = \text{const}, \quad T V^{\gamma - 1} = \text{const}, \quad T^\gamma p^{1 - \gamma} = \text{const} \quad ; \quad W = -\Delta U = \frac{p_1 V_1 - p_2 V_2}{\gamma - 1}`,
          },
          {
            label: String.raw`5) Quá trình đa biến (Polytropic: $p V^k = \text{const}$, nhiệt dung mol $C_k = \text{const}$)`,
            latex: String.raw`C_k = C_V + \frac{R}{1 - k} = C_V\frac{k - \gamma}{k - 1} \quad ; \quad W = \frac{p_1 V_1 - p_2 V_2}{k - 1} \quad ; \quad Q = n C_k\Delta T`,
          },
        ],
        variables: [
          { symbol: String.raw`k`, meaning: 'Chỉ số đa biến ($k=0$ đẳng áp, $k=1$ đẳng nhiệt, $k=\\gamma$ đoạn nhiệt, $k\\to\\infty$ đẳng tích)', unit: 'không thứ nguyên' },
          { symbol: String.raw`C_k`, meaning: 'Nhiệt dung mol không đổi dọc theo quá trình đa biến', unit: 'J/(mol·K)' },
        ],
        applicableCondition: String.raw`Khí lí tưởng có số mol $n$ và nhiệt dung $C_V$ không đổi, thực hiện các quá trình chuẩn tĩnh thuận nghịch.`,
      },
    ],
    applicableConditions: [
      String.raw`Phương trình Poisson $pV^\gamma = \text{const}$ CHỈ đúng cho quá trình đoạn nhiệt THUẬN NGHỊCH (chuẩn tĩnh); trong quá trình dãn nở tự do đoạn nhiệt vào chân không ($W = 0, Q = 0$), nhiệt độ khí lí tưởng không đổi ($\Delta T = 0$) và không tuân theo Poisson!`,
    ],
    pitfalls: [
      String.raw`Nhầm dấu công $A$ giữa sách THPT ($\Delta U = Q + A$) và giáo trình đại học ($\Delta U = Q - W$): luôn ghi rõ hệ đang SINH công (dãn nở $\Delta V > 0$) hay NHẬN công (bị nén $\Delta V < 0$).`,
    ],
    examples: [
      {
        id: 'ex-td-3-1',
        title: 'Nén đoạn nhiệt khí lưỡng nguyên tử theo phương trình Poisson',
        problem: String.raw`Nén đoạn nhiệt thuận nghịch $1\unit{mol}$ khí lí tưởng lưỡng nguyên tử ($\gamma = 1,4$) từ nhiệt độ $T_1 = 300\unit{K}$ sao cho thể tích giảm $8$ lần ($V_2 = V_1/8$). Tính nhiệt độ $T_2$ sau khi nén và công mà khí nhận vào.`,
        solution: String.raw`1) Áp dụng phương trình Poisson $T_1 V_1^{\gamma - 1} = T_2 V_2^{\gamma - 1}$:
$$T_2 = T_1\left(\frac{V_1}{V_2}\right)^{\gamma - 1} = 300 \cdot 8^{0,4} \approx 300 \cdot 2,2974 \approx 689,2\unit{K}.$$
2) Vì $Q = 0$, công khí nhận vào bằng độ tăng nội năng ($C_V = \frac{5}{2}R$):
$$A_{\text{nhận}} = \Delta U = n C_V (T_2 - T_1) = 1 \cdot \frac{5}{2}\cdot 8,314 \cdot (689,2 - 300) \approx 8090\unit{J} \approx 8,09\unit{kJ}.$$`,
        answer: String.raw`$T_2 \approx 689,2\unit{K}$, $A_{\text{nhận}} \approx 8,09\unit{kJ}$`,
      },
    ],
    relatedTopic: 'Khí lí tưởng',
    tags: ['nguyên lí nhiệt động', 'mayer', 'đoạn nhiệt', 'poisson', 'đa biến', 'công nhiệt'],
  },

  // =========================================================================
  // NHÓM 4: CHU TRÌNH NHIỆT & THẾ NHIỆT ĐỘNG
  // =========================================================================
  {
    id: 'enc-td-4-chu-trinh-the-nhiet-dong',
    grade: 12,
    domainId: 'thermodynamics-statmech',
    level: 'modern',
    chapterId: 'enc-td-c4',
    chapterTitle: 'Nhiệt học 4 · Chu trình Nhiệt, Entropy, 4 Thế Nhiệt động & Hệ thức Maxwell',
    title: 'Chu trình Carnot–Otto–Diesel–Rankine, Entropy, 4 Thế nhiệt động, Maxwell, Clausius–Clapeyron & Joule–Thomson',
    summary: String.raw`Hệ thống hóa nhiệt động lực học kỹ thuật và nhiệt động lực học giải tích bậc đại học: hiệu suất các chu trình nhiệt (Carnot, Otto, Diesel, Rankine), hệ số làm lạnh COP, 3 định nghĩa Entropy (Clausius, Boltzmann, Gibbs), 4 thế nhiệt động ($U, H, F, G$), 4 hệ thức Maxwell, chuyển pha Clapeyron / Clausius–Clapeyron và hiệu ứng tiết lưu Joule–Thomson.`,
    keyPoints: [
      String.raw`Định lí Carnot: mọi động cơ nhiệt thuận nghịch làm việc giữa hai nguồn $T_1, T_2$ đều có cùng hiệu suất tối đa $1 - T_2/T_1$, không phụ thuộc bản chất tác nhân.`,
      String.raw`Bốn thế nhiệt động ($U, H, F, G$) được liên kết với nhau qua phép biến đổi Legendre; điều kiện cân bằng bền tương ứng cực tiểu của $F$ (ở $T, V$ không đổi) và cực tiểu của $G$ (ở $T, p$ không đổi).`,
      String.raw`Bốn hệ thức Maxwell suy trực tiếp từ tính đối xứng của đạo hàm riêng bậc hai trên 4 thế nhiệt động, cho phép đo gián tiếp biến thiên entropy qua áp suất, thể tích và nhiệt độ.`,
      String.raw`Hiệu ứng Joule–Thomson ($\mu_{\text{JT}} > 0$ làm lạnh khi dãn tiết lưu) là cơ sở công nghiệp hóa lỏng khí (nitơ lỏng, heli lỏng).`,
    ],
    formulas: [
      {
        id: 'f-td-4-1',
        name: 'Hiệu suất Động cơ nhiệt (Carnot, Otto, Diesel, Rankine) & Hệ số làm lạnh COP',
        latex: String.raw`\eta = \frac{W_{\text{chu trình}}}{Q_1} = 1 - \frac{|Q_2|}{Q_1} \le \eta_{\text{Carnot}} = 1 - \frac{T_2}{T_1}`,
        corollaries: [
          {
            label: String.raw`Chu trình Otto (động cơ xăng, tỉ số nén $r = V_1/V_2$) & Chu trình Diesel (tỉ số cắt $\rho_c = V_3/V_2$)`,
            latex: String.raw`\eta_{\text{Otto}} = 1 - \frac{1}{r^{\gamma - 1}} \quad ; \quad \eta_{\text{Diesel}} = 1 - \frac{1}{r^{\gamma - 1}}\cdot\frac{\rho_c^\gamma - 1}{\gamma(\rho_c - 1)}`,
          },
          {
            label: String.raw`Chu trình Rankine (tua-bin hơi nước theo enthalpy $h$)`,
            latex: String.raw`\eta_{\text{Rankine}} = \frac{(h_3 - h_4) - (h_2 - h_1)}{h_3 - h_2} \approx 1 - \frac{h_4 - h_1}{h_3 - h_2}`,
          },
          {
            label: String.raw`Hệ số làm lạnh (COP) của máy lạnh & Hệ số hiệu năng của bơm nhiệt`,
            latex: String.raw`\mathrm{COP}_{\text{lạnh}} = \frac{Q_2}{W} \le \frac{T_2}{T_1 - T_2} \quad ; \quad \mathrm{COP}_{\text{bơm nhiệt}} = \frac{Q_1}{W} \le \frac{T_1}{T_1 - T_2} = \mathrm{COP}_{\text{lạnh}} + 1`,
          },
        ],
        variables: [
          { symbol: String.raw`T_1, T_2`, meaning: 'Nhiệt độ tuyệt đối nguồn nóng và nguồn lạnh', unit: 'K' },
          { symbol: String.raw`r, \rho_c`, meaning: 'Tỉ số nén thể tích và tỉ số giãn nở đẳng áp (chu trình Diesel)', unit: 'không thứ nguyên' },
          { symbol: String.raw`h_1,\dots,h_4`, meaning: 'Enthalpy riêng của hơi nước tại 4 đỉnh chu trình Rankine', unit: 'J/kg' },
        ],
        applicableCondition: String.raw`Hiệu suất Otto và Diesel giả thiết chu trình khí chuẩn (khí lí tưởng, $C_V, \gamma = \text{const}$, thuận nghịch nội tại); dấu "$=$" trong giới hạn Carnot/COP chỉ đạt khi chu trình thuận nghịch hoàn toàn.`,
      },
      {
        id: 'f-td-4-2',
        name: 'Ba định nghĩa Entropy: Clausius, Boltzmann & Gibbs',
        latex: String.raw`\mathrm{d}S = \frac{\delta Q_{\text{rev}}}{T} \quad ; \quad S = k_B \ln\Omega \quad ; \quad S = -k_B \sum_i P_i \ln P_i`,
        corollaries: [
          {
            label: String.raw`Biến thiên entropy của $n$ mol khí lí tưởng giữa hai trạng thái $(T_1, V_1)$ và $(T_2, V_2)$`,
            latex: String.raw`\Delta S = n C_V\ln\left(\frac{T_2}{T_1}\right) + n R\ln\left(\frac{V_2}{V_1}\right) = n C_p\ln\left(\frac{T_2}{T_1}\right) - n R\ln\left(\frac{p_2}{p_1}\right)`,
          },
        ],
        variables: [
          { symbol: String.raw`S`, meaning: 'Entropy của hệ nhiệt động', unit: 'J/K' },
          { symbol: String.raw`\Omega, P_i`, meaning: 'Số trạng thái vi mô và xác suất hệ ở trạng thái vi mô thứ $i$', unit: 'không thứ nguyên' },
        ],
        applicableCondition: String.raw`Công thức Boltzmann $S = k_B\ln\Omega$ là trường hợp đặc biệt của Gibbs khi mọi trạng thái vi mô có xác suất bằng nhau $P_i = 1/\Omega$ (tập hợp vi chính tắc).`,
      },
      {
        id: 'f-td-4-3',
        name: 'Bốn Thế nhiệt động (U, H, F, G) & Bốn Hệ thức Maxwell',
        latex: String.raw`\begin{aligned} \mathrm{d}U &= T\,\mathrm{d}S - p\,\mathrm{d}V & (U) \\ \mathrm{d}H &= T\,\mathrm{d}S + V\,\mathrm{d}p & (H = U + pV) \\ \mathrm{d}F &= -S\,\mathrm{d}T - p\,\mathrm{d}V & (F = U - TS) \\ \mathrm{d}G &= -S\,\mathrm{d}T + V\,\mathrm{d}p & (G = H - TS) \end{aligned}`,
        corollaries: [
          {
            label: String.raw`Bốn hệ thức Maxwell suy từ đạo hàm riêng hỗn hợp của $(U, H, F, G)$`,
            latex: String.raw`\left(\pdv{T}{V}\right)_S = -\left(\pdv{p}{S}\right)_V \quad ; \quad \left(\pdv{T}{p}\right)_S = \left(\pdv{V}{S}\right)_p \quad ; \quad \left(\pdv{S}{V}\right)_T = \left(\pdv{p}{T}\right)_V \quad ; \quad \left(\pdv{S}{p}\right)_T = -\left(\pdv{V}{T}\right)_p`,
          },
        ],
        variables: [
          { symbol: String.raw`U, H`, meaning: 'Nội năng và Enthalpy (hàm nhiệt)', unit: 'J' },
          { symbol: String.raw`F, G`, meaning: 'Năng lượng tự do Helmholtz và năng lượng tự do Gibbs', unit: 'J' },
        ],
        applicableCondition: String.raw`Hệ đơn thành phần có số hạt $N$ không đổi, chỉ trao đổi công thể tích $-p\,\mathrm{d}V$ (nếu $N$ thay đổi thì cộng thêm số hạng $+\mu\,\mathrm{d}N$).`,
      },
      {
        id: 'f-td-4-4',
        name: 'Phương trình Clapeyron, Clausius–Clapeyron & Hệ số Joule–Thomson',
        latex: String.raw`\dv{p}{T} = \frac{L}{T(V_2 - V_1)} \quad ; \quad \mu_{\text{JT}} = \left(\pdv{T}{p}\right)_H = \frac{1}{C_p}\left[T\left(\pdv{V}{T}\right)_p - V\right]`,
        corollaries: [
          {
            label: String.raw`Phương trình Clausius–Clapeyron cho đường cong áp suất hơi bão hòa (lỏng $\leftrightarrow$ hơi lí tưởng)`,
            latex: String.raw`\dv{\ln p}{T} = \frac{L_m}{R T^2} \quad \implies \quad \ln\left(\frac{p_2}{p_1}\right) = -\frac{L_m}{R}\left(\frac{1}{T_2} - \frac{1}{T_1}\right)`,
          },
        ],
        variables: [
          { symbol: String.raw`L, L_m`, meaning: 'Nhiệt chuyển pha riêng và nhiệt chuyển pha mol', unit: 'J/kg ; J/mol' },
          { symbol: String.raw`\mu_{\text{JT}}`, meaning: 'Hệ số Joule–Thomson ($> 0$: làm lạnh khi giảm áp; $< 0$: nóng lên)', unit: 'K/Pa' },
        ],
        applicableCondition: String.raw`Clapeyron đúng chính xác cho mọi chuyển pha bậc 1; Clausius–Clapeyron giả thiết $V_{\text{hơi}} \gg V_{\text{lỏng}}$, hơi là khí lí tưởng và $L_m \approx \text{const}$; khí lí tưởng luôn có $\mu_{\text{JT}} = 0$.`,
      },
    ],
    applicableConditions: [
      String.raw`Thế Gibbs $G$ đặc biệt quan trọng trong hóa học và chuyển pha vì các thí nghiệm thường tiến hành ở áp suất và nhiệt độ không đổi (tại cân bằng pha: $\mu_1(p,T) = \mu_2(p,T)$).`,
    ],
    pitfalls: [
      String.raw`Nhầm lẫn: khí lí tưởng đi qua van tiết lưu Joule–Thomson KHÔNG đổi nhiệt độ ($\mu_{\text{JT}} = 0$); chỉ khí THỰC (có lực hút Van der Waals) mới lạnh đi dưới nhiệt độ nghịch đảo $T_{\text{inv}}$.`,
    ],
    examples: [
      {
        id: 'ex-td-4-1',
        title: 'Hiệu suất chu trình Otto của động cơ xăng',
        problem: String.raw`Một động cơ xăng hoạt động theo chu trình Otto lí tưởng với tỉ số nén $r = 8$ và chỉ số đoạn nhiệt $\gamma = 1,4$. Tính hiệu suất nhiệt lí thuyết $\eta_{\text{Otto}}$ của động cơ.`,
        solution: String.raw`Áp dụng công thức hiệu suất chu trình Otto:
$$\eta_{\text{Otto}} = 1 - \frac{1}{r^{\gamma - 1}} = 1 - \frac{1}{8^{0,4}} \approx 1 - \frac{1}{2,2974} \approx 0,5647 = 56,5\%.$$`,
        answer: String.raw`$\eta_{\text{Otto}} \approx 56,5\%$`,
      },
    ],
    relatedTopic: 'Vật lí nhiệt',
    tags: ['carnot', 'otto', 'diesel', 'rankine', 'entropy', 'maxwell', 'clausius-clapeyron', 'joule-thomson'],
  },

  // =========================================================================
  // NHÓM 5: TRUYỀN NHIỆT & BỨC XẠ NHIỆT
  // =========================================================================
  {
    id: 'enc-td-5-truyen-nhiet-buc-xa',
    grade: 12,
    domainId: 'thermodynamics-statmech',
    level: 'olympiad',
    chapterId: 'enc-td-c5',
    chapterTitle: 'Nhiệt học 5 · Dẫn nhiệt, Đối lưu & Bức xạ vật đen Planck',
    title: 'Truyền nhiệt & Bức xạ nhiệt: Fourier, Phương trình nhiệt, Đối lưu Newton, Stefan–Boltzmann, Wien, Planck & Kirchhoff',
    summary: String.raw`Bao quát cả ba cơ chế truyền nhiệt trong tự nhiên và kỹ thuật (dẫn nhiệt Fourier, đối lưu Newton, bức xạ điện từ) cùng nền tảng ra đời Cơ học lượng tử: định luật bức xạ vật đen Planck, định luật Stefan–Boltzmann, dịch chuyển Wien và định luật Kirchhoff.`,
    keyPoints: [
      String.raw`Dẫn nhiệt tuân theo định luật Fourier ($\vec{q} = -\kappa\nabla T$): nhiệt luôn truyền từ nơi nhiệt độ cao sang nơi nhiệt độ thấp với công suất tỉ lệ gradient nhiệt độ.`,
      String.raw`Đối lưu nhiệt phụ thuộc chuyển động vĩ mô của chất lưu, được mô hình hóa bởi định luật làm nguội Newton.`,
      String.raw`Định luật bức xạ Planck giải quyết hoàn hảo "thảm họa tử ngoại" bằng giả thuyết lượng tử hóa năng lượng $E = nh\nu$, từ đó tích phân ra chính xác cả định luật Stefan–Boltzmann lẫn dịch chuyển Wien.`,
    ],
    formulas: [
      {
        id: 'f-td-5-1',
        name: 'Định luật dẫn nhiệt Fourier, Phương trình truyền nhiệt & Đối lưu Newton',
        latex: String.raw`\vec{q} = -\kappa\nabla T \quad ; \quad \pdv{T}{t} = \alpha_{\text{nh}}\nabla^2 T \ \left(\alpha_{\text{nh}} = \frac{\kappa}{\rho c}\right) \quad ; \quad \Phi_{\text{đối lưu}} = h S (T_{\text{vật}} - T_{\text{mt}})`,
        corollaries: [
          {
            label: String.raw`Dẫn nhiệt ổn định qua tấm phẳng dày $d$, tiết diện $S$ & Điện trở nhiệt`,
            latex: String.raw`\Phi_{\text{dẫn}} = \dv{Q}{t} = \frac{\kappa S (T_1 - T_2)}{d} = \frac{T_1 - T_2}{R_{\text{nh}}} \quad \left(R_{\text{nh}} = \frac{d}{\kappa S}\right)`,
          },
          {
            label: String.raw`Định luật làm nguội Newton theo thời gian`,
            latex: String.raw`T(t) = T_{\text{mt}} + (T_0 - T_{\text{mt}})e^{-t/\tau} \quad \left(\tau = \frac{m c}{h S}\right)`,
          },
        ],
        variables: [
          { symbol: String.raw`\vec{q}, \Phi`, meaning: 'Mật độ thông lượng nhiệt và công suất truyền nhiệt', unit: 'W/m² ; W' },
          { symbol: String.raw`\kappa, \alpha_{\text{nh}}`, meaning: 'Hệ số dẫn nhiệt và hệ số khuếch tán nhiệt', unit: 'W/(m·K) ; m²/s' },
          { symbol: String.raw`h`, meaning: 'Hệ số trao đổi nhiệt đối lưu bề mặt', unit: 'W/(m²·K)' },
        ],
        applicableCondition: String.raw`Phương trình nhiệt chuẩn áp dụng cho môi trường đồng chất đẳng hướng không có nguồn nhiệt nội; định luật làm nguội Newton chính xác khi độ chênh lệch nhiệt độ $|T - T_{\text{mt}}|$ không quá lớn.`,
      },
      {
        id: 'f-td-5-2',
        name: 'Định luật Stefan–Boltzmann, Dịch chuyển Wien & Định luật Kirchhoff',
        latex: String.raw`\mathcal{P} = \varepsilon\sigma S T^4 \quad ; \quad \lambda_{\max} T = b \approx 2,898\times 10^{-3}\unit{m\cdot K} \quad ; \quad \frac{e(\lambda, T)}{a(\lambda, T)} = E_{\text{vật đen}}(\lambda, T)`,
        corollaries: [
          {
            label: String.raw`Công suất bức xạ trao đổi ròng với môi trường ở nhiệt độ $T_{\text{mt}}$ & Độ phát xạ Kirchhoff`,
            latex: String.raw`\mathcal{P}_{\text{net}} = \varepsilon\sigma S\left(T^4 - T_{\text{mt}}^4\right) \quad ; \quad \varepsilon(\lambda, T) = a(\lambda, T)`,
          },
        ],
        variables: [
          { symbol: String.raw`\sigma`, meaning: String.raw`Hằng số Stefan–Boltzmann ($5,670374\times 10^{-8}$)`, unit: 'W/(m²·K⁴)' },
          { symbol: String.raw`\varepsilon, a`, meaning: 'Độ đen (hệ số phát xạ) và hệ số hấp thụ ($0 \\le \\varepsilon, a \\le 1$; vật đen tuyệt đối $= 1$)', unit: 'không thứ nguyên' },
          { symbol: String.raw`b`, meaning: 'Hằng số dịch chuyển Wien', unit: 'm·K' },
        ],
        applicableCondition: String.raw`Áp dụng cho bức xạ nhiệt cân bằng; định luật Kirchhoff đúng tại cùng bước sóng $\lambda$ và cùng nhiệt độ $T$ trong trạng thái cân bằng nhiệt cục bộ.`,
      },
      {
        id: 'f-td-5-3',
        name: 'Định luật Bức xạ vật đen Planck (theo tần số ν và bước sóng λ)',
        latex: String.raw`u(\nu, T) = \frac{8\pi h\nu^3}{c^3}\frac{1}{e^{h\nu/(k_B T)} - 1} \quad ; \quad B_\lambda(T) = \frac{2 h c^2}{\lambda^5}\frac{1}{e^{hc/(\lambda k_B T)} - 1}`,
        corollaries: [
          {
            label: String.raw`Hai giới hạn tiệm cận: Rayleigh–Jeans ($h\nu \ll k_B T$) & Wien ($h\nu \gg k_B T$)`,
            latex: String.raw`u_{\text{RJ}}(\nu, T) \approx \frac{8\pi\nu^2}{c^3}k_B T \quad ; \quad u_{\text{Wien}}(\nu, T) \approx \frac{8\pi h\nu^3}{c^3}e^{-h\nu/(k_B T)}`,
          },
          {
            label: String.raw`Liên hệ chính xác hằng số Stefan–Boltzmann từ tích phân định luật Planck`,
            latex: String.raw`\sigma = \frac{2\pi^5 k_B^4}{15 h^3 c^2}`,
          },
        ],
        variables: [
          { symbol: String.raw`u(\nu, T)`, meaning: 'Mật độ phổ năng lượng bức xạ theo tần số trong hốc vật đen', unit: 'J/(m³·Hz)' },
          { symbol: String.raw`B_\lambda(T)`, meaning: 'Độ chói năng lượng phổ theo bước sóng trên đơn vị góc khối', unit: 'W/(m³·sr)' },
        ],
        applicableCondition: String.raw`Đúng chính xác cho vật đen tuyệt đối (hốc bức xạ cân bằng nhiệt động) trên toàn phổ điện từ từ sóng vô tuyến tới tia gamma.`,
      },
    ],
    applicableConditions: [
      String.raw`Trong chân không, chỉ có bức xạ nhiệt hoạt động được (dẫn nhiệt và đối lưu đều cần môi trường vật chất).`,
    ],
    pitfalls: [
      String.raw`Khi dùng định luật Stefan–Boltzmann $\mathcal{P}_{\text{net}} = \varepsilon\sigma S(T^4 - T_{\text{mt}}^4)$, TUYỆT ĐỐI không thay bằng $(T - T_{\text{mt}})^4$ và bắt buộc dùng nhiệt độ Kelvin $T$.`,
    ],
    examples: [
      {
        id: 'ex-td-5-1',
        title: 'Công suất bức xạ ròng của dây tóc bóng đèn sợi đốt',
        problem: String.raw`Một dây tóc vonfram có diện tích bề mặt $S = 1,0\unit{cm^2}$, độ phát xạ $\varepsilon = 0,4$ được đốt nóng tới $T = 2500\unit{K}$ trong bóng đèn ở môi trường $T_{\text{mt}} = 300\unit{K}$. Tính công suất bức xạ ròng $\mathcal{P}_{\text{net}}$ (lấy $\sigma = 5,67\times 10^{-8}\unit{W/(m^2\cdot K^4)}$).`,
        solution: String.raw`Đổi $S = 10^{-4}\unit{m^2}$. Vì $300^4 \ll 2500^4$, ta có:
$$\mathcal{P}_{\text{net}} = \varepsilon\sigma S(T^4 - T_{\text{mt}}^4) \approx 0,4 \cdot 5,67\times 10^{-8} \cdot 10^{-4} \cdot (2500)^4 \approx 88,6\unit{W}.$$`,
        answer: String.raw`$\mathcal{P}_{\text{net}} \approx 88,6\unit{W}$`,
      },
    ],
    relatedTopic: 'Vật lí nhiệt',
    tags: ['fourier', 'dẫn nhiệt', 'đối lưu', 'stefan-boltzmann', 'wien', 'planck', 'kirchhoff', 'bức xạ nhiệt'],
  },

  // =========================================================================
  // NHÓM 6: VẬT LÍ THỐNG KÊ
  // =========================================================================
  {
    id: 'enc-td-6-vat-li-thong-ke',
    grade: 12,
    domainId: 'thermodynamics-statmech',
    level: 'modern',
    chapterId: 'enc-td-c6',
    chapterTitle: 'Nhiệt học 6 · Vật lí Thống kê, BEC, Debye T³ & Mô hình Ising',
    title: 'Vật lí Thống kê: Tổng trạng thái Z/Ξ, MB–FD–BE, Ngưng tụ BEC, Einstein–Debye & Mô hình Ising',
    summary: String.raw`Hệ thống hóa toàn bộ nền tảng Vật lí thống kê đại học và hiện đại: ba tập hợp thống kê (vi chính tắc $\Omega$, chính tắc $Z$, đại chính tắc $\Xi$), cách rút ra mọi đại lượng nhiệt động $(F, U, S, p)$ từ $Z$, ba phân bố lượng tử–cổ điển, nhiệt độ ngưng tụ Bose–Einstein (BEC), mô hình nhiệt dung chất rắn Einstein & Debye ($T^3$) và Hamiltonian mô hình Ising về chuyển pha sắt từ.`,
    keyPoints: [
      String.raw`Hàm phân bố tổng trạng thái $Z = \sum_i e^{-\beta E_i}$ là "chiếc chìa khóa vạn năng" của vật lí thống kê: chỉ cần tính được $Z$, mọi đại lượng nhiệt động vĩ mô đều suy ra bằng đạo hàm của $\ln Z$.`,
      String.raw`Khi nhiệt độ hạ dưới $T_c$, một tỉ lệ vĩ mô các hạt Boson đồng loạt rơi vào trạng thái lượng tử cơ bản $E = 0$, tạo nên pha vật chất lượng tử vĩ mô — Ngưng tụ Bose–Einstein (BEC).`,
      String.raw`Mô hình Debye xét phổ dao động mạng tinh thể tập thể (phonon) và tiên đoán chính xác định luật nhiệt dung $C_V \propto T^3$ ở nhiệt độ cực thấp.`,
      String.raw`Mô hình Ising là mô hình kinh điển nghiên cứu chuyển pha bậc hai và hiện tượng tới hạn trong vật lí vật chất ngưng tụ.`,
    ],
    formulas: [
      {
        id: 'f-td-6-1',
        name: 'Tổng trạng thái Z (Vi chính tắc, Chính tắc, Đại chính tắc Ξ) & Liên hệ với F, U, S, p',
        latex: String.raw`Z = \sum_{i} e^{-\beta E_i} \quad \left(\beta = \frac{1}{k_B T}\right) \quad ; \quad \Xi = \sum_{N, i} e^{-\beta(E_i - \mu N)} \quad ; \quad P_i = \frac{e^{-\beta E_i}}{Z}`,
        corollaries: [
          {
            label: String.raw`Rút ra các đại lượng nhiệt động $F, U, S, p, C_V$ từ hàm tổng trạng thái chính tắc $Z$`,
            latex: String.raw`F = -k_B T\ln Z \quad ; \quad U = -\pdv{\ln Z}{\beta} \quad ; \quad S = -\left(\pdv{F}{T}\right)_V \quad ; \quad p = k_B T\left(\pdv{\ln Z}{V}\right)_T`,
          },
          {
            label: String.raw`Tập hợp vi chính tắc ($\Omega$) & Thế đại chính tắc ($\Phi_G$)`,
            latex: String.raw`S = k_B\ln\Omega(E, V, N) \quad ; \quad \Phi_G = -k_B T\ln\Xi = -p V \quad ; \quad \langle N \rangle = k_B T\left(\pdv{\ln\Xi}{\mu}\right)_{T, V}`,
          },
        ],
        variables: [
          { symbol: String.raw`Z, \Xi`, meaning: 'Hàm tổng trạng thái chính tắc (canonical) và đại chính tắc (grand canonical)', unit: 'không thứ nguyên' },
          { symbol: String.raw`\beta`, meaning: String.raw`Nghịch đảo nhiệt độ năng lượng ($\beta = 1/(k_B T)$)`, unit: 'J⁻¹' },
          { symbol: String.raw`\mu`, meaning: 'Thế hóa học của hệ trao đổi hạt', unit: 'J' },
        ],
        applicableCondition: String.raw`Hệ ở trạng thái cân bằng nhiệt động; với $N$ hạt cổ điển đồng nhất không phân biệt được cần chia thêm $N!$ vào $Z_N = Z_1^N / N!$ để tránh nghịch lí Gibbs.`,
      },
      {
        id: 'f-td-6-2',
        name: 'Thống kê Maxwell–Boltzmann, Fermi–Dirac, Bose–Einstein & Ngưng tụ BEC',
        latex: String.raw`\bar{n}_i = \frac{1}{e^{(E_i - \mu)/(k_B T)} + a} \quad \begin{cases} a = 0 & (\text{Maxwell–Boltzmann}) \\ a = +1 & (\text{Fermi–Dirac, spin bán nguyên}) \\ a = -1 & (\text{Bose–Einstein, spin nguyên}) \end{cases}`,
        corollaries: [
          {
            label: String.raw`Nhiệt độ tới hạn ngưng tụ Bose–Einstein (BEC) 3D & Tỉ lệ hạt ngưng tụ $N_0/N$`,
            latex: String.raw`T_c = \frac{2\pi\hbar^2}{m k_B}\left(\frac{n}{\zeta(3/2)}\right)^{2/3} \quad (\zeta(3/2) \approx 2,612) \quad ; \quad \frac{N_0}{N} = 1 - \left(\frac{T}{T_c}\right)^{3/2} \ (T \le T_c)`,
          },
          {
            label: String.raw`Năng lượng Fermi của khí electron tự do 3D ở $T = 0\unit{K}$`,
            latex: String.raw`E_F = \frac{\hbar^2}{2 m}\left(3\pi^2 n\right)^{2/3}`,
          },
        ],
        variables: [
          { symbol: String.raw`n = N/V`, meaning: 'Mật độ số hạt trong không gian 3 chiều', unit: 'm⁻³' },
          { symbol: String.raw`T_c`, meaning: 'Nhiệt độ tới hạn bắt đầu xảy ra ngưng tụ Bose–Einstein', unit: 'K' },
          { symbol: String.raw`E_F`, meaning: 'Mức năng lượng Fermi (mức bị chiếm cao nhất tại $0\\unit{K}$)', unit: 'J hoặc eV' },
        ],
        applicableCondition: String.raw`Các công thức $T_c$ và $E_F$ áp dụng cho khí lượng tử lí tưởng (không tương tác), phi tương đối tính, trong hộp 3 chiều (khí boson tự do đồng nhất 1D/2D không có BEC tại $T > 0$).`,
      },
      {
        id: 'f-td-6-3',
        name: 'Mô hình Nhiệt dung chất rắn: Dulong–Petit, Einstein & Debye (Định luật T³)',
        latex: String.raw`C_{V,\text{Einstein}} = 3 R\left(\frac{\Theta_E}{T}\right)^2\frac{e^{\Theta_E/T}}{(e^{\Theta_E/T} - 1)^2} \quad ; \quad C_{V,\text{Debye}} = 9 R\left(\frac{T}{\Theta_D}\right)^3\int_0^{\Theta_D/T}\frac{x^4 e^x}{(e^x - 1)^2}\,\mathrm{d}x`,
        corollaries: [
          {
            label: String.raw`Giới hạn nhiệt độ thấp (Định luật $T^3$ Debye) & Nhiệt độ cao (Dulong–Petit)`,
            latex: String.raw`C_V(T \ll \Theta_D) \approx \frac{12\pi^4}{5}R\left(\frac{T}{\Theta_D}\right)^3 \quad ; \quad C_V(T \gg \Theta_D) \approx 3 R`,
          },
        ],
        variables: [
          { symbol: String.raw`\Theta_E, \Theta_D`, meaning: String.raw`Nhiệt độ đặc trưng Einstein ($\hbar\omega_E/k_B$) và nhiệt độ Debye ($\hbar\omega_D/k_B$)`, unit: 'K' },
        ],
        applicableCondition: String.raw`Xét đóng góp dao động mạng tinh thể (phonon) trong chất rắn cách điện hoặc tinh thể nguyên tử; trong kim loại ở nhiệt độ cực thấp cần cộng thêm nhiệt dung electron tỉ lệ tuyến tính $\gamma_e T$.`,
      },
      {
        id: 'f-td-6-4',
        name: 'Hamiltonian Mô hình Ising (Chuyển pha sắt từ)',
        latex: String.raw`\mathcal{H} = -J\sum_{\langle i, j \rangle} s_i s_j - h\sum_{i} s_i \quad (s_i \in \{-1, +1\})`,
        corollaries: [
          {
            label: String.raw`Nghiệm chính xác Onsager trên mạng vuông 2D ($h = 0$) & Xấp xỉ trường trung bình (Mean-Field)`,
            latex: String.raw`k_B T_{c,\text{2D}} = \frac{2 J}{\ln(1 + \sqrt{2})} \approx 2,269\,J \quad ; \quad m = \tanh\left(\frac{z J m + h}{k_B T}\right) \implies k_B T_{c,\text{MF}} = z J`,
          },
        ],
        variables: [
          { symbol: String.raw`J`, meaning: 'Hằng số tương tác trao đổi lân cận gần nhất ($J > 0$: sắt từ; $J < 0$: phản sắt từ)', unit: 'J' },
          { symbol: String.raw`s_i`, meaning: 'Biến spin cổ điển tại nút mạng thứ $i$', unit: 'không thứ nguyên' },
          { symbol: String.raw`h, z`, meaning: 'Trường từ ngoài quy đổi năng lượng và số nút lân cận gần nhất', unit: 'J ; —' },
        ],
        applicableCondition: String.raw`Mô hình Ising 1D không có chuyển pha ở $T > 0$; chuyển pha sắt từ tự phát chỉ xuất hiện từ không gian $d \ge 2$ trở lên.`,
      },
    ],
    applicableConditions: [
      String.raw`Thống kê lượng tử chuyển mượt về thống kê cổ điển Maxwell–Boltzmann khi bước sóng nhiệt de Broglie $\lambda_{\text{th}} = \frac{h}{\sqrt{2\pi m k_B T}}$ nhỏ hơn rất nhiều khoảng cách trung bình giữa các hạt ($n\lambda_{\text{th}}^3 \ll 1$).`,
    ],
    pitfalls: [
      String.raw`Trong mô hình Einstein ở nhiệt độ rất thấp ($T \ll \Theta_E$), nhiệt dung giảm theo hàm mũ $e^{-\Theta_E/T}$ (nhanh hơn thực nghiệm); chỉ mô hình Debye mới cho đúng quy luật thực nghiệm $C_V \propto T^3$.`,
    ],
    examples: [
      {
        id: 'ex-td-6-1',
        title: 'Phân số hạt ngưng tụ Bose–Einstein ở nửa nhiệt độ tới hạn',
        problem: String.raw`Một khí Boson tự do 3D được làm lạnh xuống nhiệt độ $T = 0,25\,T_c$. Tính phần trăm số nguyên tử đang nằm ở trạng thái lượng tử cơ bản (ngưng tụ BEC).`,
        solution: String.raw`Áp dụng công thức tỉ lệ hạt ngưng tụ cho khí Boson 3D khi $T < T_c$:
$$\frac{N_0}{N} = 1 - \left(\frac{T}{T_c}\right)^{3/2} = 1 - (0,25)^{3/2} = 1 - \left(\frac{1}{2}\right)^3 = 1 - \frac{1}{8} = 0,875 = 87,5\%.$$`,
        answer: String.raw`$N_0 / N = 87,5\%$`,
      },
    ],
    relatedTopic: 'Vật lí nhiệt',
    tags: ['vật lí thống kê', 'tổng trạng thái', 'fermi-dirac', 'bose-einstein', 'bec', 'debye', 'einstein', 'ising'],
  },
];
