import type { Lesson } from '../../types';

/**
 * Từ điển Công thức Dao động, Sóng cơ, Âm học, Quang học & Quang tử học (THPT GDPT 2018 → IPhO → Đại học)
 * Toàn bộ công thức LaTeX dùng String.raw và được kiểm duyệt nghiêm ngặt bởi scripts/audit-katex.mjs.
 * Gồm 5 đại nhóm đầy đủ:
 *  1. Dao động (Điều hòa, Tổng hợp, Con lắc lò xo/đơn/vật lí/xoắn, Năng lượng, Tắt dần 3 chế độ, Cưỡng bức, Q-factor, Dao động liên kết)
 *  2. Sóng cơ & Âm học (d'Alembert, Tốc độ Newton–Laplace, Cường độ & dB, Giao thoa, Sóng dừng, Vận tốc pha/nhóm, Doppler, Mach, Phách, Trở kháng âm)
 *  3. Quang hình học (Fermat, Snell, Phản xạ toàn phần, Bản mặt song song, Lăng kính, Gương cầu, Thấu kính & Lensmaker, Newton, Hệ 2 TK, Ma trận ABCD, Dụng cụ quang)
 *  4. Quang học sóng (Young toàn diện, Bản mỏng & Newton, Michelson & Fabry–Pérot, Nhiễu xạ 1 khe/Airy/Cách tử, Rayleigh, Malus, Brewster, Fresnel, Lưỡng chiết)
 *  5. Quang tử & Laser (Thông lượng photon & Áp suất bức xạ, Hệ số Einstein A/B, Hốc cộng hưởng Laser, Chùm tia Gauss, Khẩu độ số NA sợi quang)
 */
export const WAVES_OPTICS_ENCYCLOPEDIA_LESSONS: Lesson[] = [
  // =========================================================================
  // NHÓM 1: DAO ĐỘNG
  // =========================================================================
  {
    id: 'enc-wo-1-dao-dong',
    grade: 11,
    domainId: 'oscillations-waves',
    level: 'olympiad',
    chapterId: 'enc-wo-c1',
    chapterTitle: 'Dao động & Sóng 1 · Dao động Điều hòa, Tắt dần, Cưỡng bức & Liên kết',
    title: 'Dao động toàn diện: Điều hòa, Các loại Con lắc, Tắt dần, Cộng hưởng, Hệ số Q & Mode chuẩn',
    summary: String.raw`Tổng hợp trọn bộ công thức về dao động cơ học từ chương trình THPT đến Đại học & IPhO: động học–năng lượng dao động điều hòa, tổng hợp dao động, con lắc lò xo (ngang/đứng/nghiêng, ghép lò xo), con lắc đơn (góc nhỏ, góc lớn, ngoại lực/nhiệt độ/độ cao), con lắc vật lí–xoắn, 3 chế độ tắt dần, dao động cưỡng bức, hệ số phẩm chất $Q$ và hệ dao động liên kết (mode chuẩn).`,
    keyPoints: [
      String.raw`Dao động điều hòa là nghiệm của phương trình vi phân tuyến tính $\ddot{x} + \omega^2 x = 0$; vận tốc sớm pha $\frac{\pi}{2}$ so với li độ, gia tốc ngược pha với li độ.`,
      String.raw`Chu kì con lắc đơn góc lớn tăng theo biên độ góc $\alpha_0$; ngoài ra chu kì nhạy với gia tốc hiệu dụng $\vec{g}_{\text{hd}}$, nhiệt độ môi trường và độ cao so với mặt đất.`,
      String.raw`Dao động tắt dần phân làm 3 chế độ theo tỉ số giữa hệ số tắt dần $\beta$ và tần số góc riêng $\omega_0$: tắt dần yếu ($\beta < \omega_0$), tới hạn ($\beta = \omega_0$) và mạnh ($\beta > \omega_0$).`,
      String.raw`Hệ $N$ vật dao động liên kết có $N$ tần số riêng (mode chuẩn), mà mọi chuyển động bất kì của hệ đều là chồng chất tuyến tính của các mode chuẩn đó.`,
    ],
    formulas: [
      {
        id: 'f-wo-1-1',
        name: 'Phương trình x, v, a, Hệ thức độc lập thời gian & Tổng hợp 2 dao động điều hòa',
        latex: String.raw`x = A\cos(\omega t + \varphi) \quad ; \quad v = -\omega A\sin(\omega t + \varphi) \quad ; \quad a = -\omega^2 x`,
        corollaries: [
          {
            label: String.raw`Hệ thức độc lập thời gian giữa $(x, v)$ và $(v, a)$`,
            latex: String.raw`A^2 = x^2 + \frac{v^2}{\omega^2} \quad ; \quad \frac{v^2}{(\omega A)^2} + \frac{a^2}{(\omega^2 A)^2} = 1`,
          },
          {
            label: String.raw`Tổng hợp 2 dao động điều hòa cùng phương, cùng tần số ($x = x_1 + x_2$)`,
            latex: String.raw`A = \sqrt{A_1^2 + A_2^2 + 2 A_1 A_2\cos(\varphi_2 - \varphi_1)} \quad ; \quad \tan\varphi = \frac{A_1\sin\varphi_1 + A_2\sin\varphi_2}{A_1\cos\varphi_1 + A_2\cos\varphi_2}`,
            note: String.raw`Cùng pha: $A = A_1 + A_2$; ngược pha: $A = |A_1 - A_2|$; vuông pha: $A = \sqrt{A_1^2 + A_2^2}$.`,
          },
        ],
        variables: [
          { symbol: String.raw`x, A`, meaning: 'Li độ tức thời và biên độ dao động', unit: 'm' },
          { symbol: String.raw`\omega, T, f`, meaning: String.raw`Tần số góc ($\omega = 2\pi f = 2\pi/T$), chu kì và tần số`, unit: 'rad/s ; s ; Hz' },
          { symbol: String.raw`\varphi`, meaning: 'Pha ban đầu tại thời điểm $t = 0$', unit: 'rad' },
        ],
        applicableCondition: String.raw`Áp dụng cho dao động điều hòa lí tưởng (lực kéo về tuyến tính $F = -kx$, không ma sát); công thức tổng hợp yêu cầu 2 dao động thành phần cùng phương và cùng tần số góc $\omega$.`,
      },
      {
        id: 'f-wo-1-2',
        name: 'Con lắc lò xo (Ngang / Đứng / Nghiêng, Ghép lò xo) & Năng lượng dao động',
        latex: String.raw`\omega = \sqrt{\frac{k}{m}} \quad ; \quad T = 2\pi\sqrt{\frac{m}{k}} = 2\pi\sqrt{\frac{\Delta\ell_0}{g\sin\alpha}} \quad ; \quad W = W_{\text{đ}} + W_t = \frac{1}{2}k A^2 = \frac{1}{2}m\omega^2 A^2`,
        corollaries: [
          {
            label: String.raw`Độ dãn tại vị trí cân bằng ($\Delta\ell_0$) và Lực đàn hồi cực đại / cực tiểu`,
            latex: String.raw`\Delta\ell_{0,\text{ngang}} = 0, \quad \Delta\ell_{0,\text{đứng}} = \frac{mg}{k}, \quad \Delta\ell_{0,\text{nghiêng}} = \frac{mg\sin\alpha}{k} \quad ; \quad F_{\text{đh, max}} = k(\Delta\ell_0 + A)`,
            note: String.raw`Lực đàn hồi cực tiểu: $F_{\text{đh, min}} = k(\Delta\ell_0 - A)$ nếu $A < \Delta\ell_0$, và bằng $0$ nếu $A \ge \Delta\ell_0$.`,
          },
          {
            label: String.raw`Ghép lò xo nối tiếp, song song & Chia cắt lò xo`,
            latex: String.raw`\frac{1}{k_{\text{nt}}} = \frac{1}{k_1} + \frac{1}{k_2} \ (T_{\text{nt}}^2 = T_1^2 + T_2^2) \quad ; \quad k_{\text{ss}} = k_1 + k_2 \ \left(\frac{1}{T_{\text{ss}}^2} = \frac{1}{T_1^2} + \frac{1}{T_2^2}\right) \quad ; \quad k\ell_0 = \text{const}`,
          },
          {
            label: String.raw`Động năng & Thế năng tức thời (biến thiên tuần hoàn với tần số góc $2\omega$)`,
            latex: String.raw`W_{\text{đ}} = \frac{1}{2}m\omega^2(A^2 - x^2) = W\sin^2(\omega t + \varphi) \quad ; \quad W_t = \frac{1}{2}k x^2 = W\cos^2(\omega t + \varphi)`,
          },
        ],
        variables: [
          { symbol: String.raw`k, m`, meaning: 'Độ cứng lò xo và khối lượng vật nặng', unit: 'N/m ; kg' },
          { symbol: String.raw`\Delta\ell_0`, meaning: 'Độ biến dạng của lò xo ở vị trí cân bằng', unit: 'm' },
          { symbol: String.raw`W`, meaning: 'Cơ năng toàn phần của con lắc (bảo toàn)', unit: 'J' },
        ],
        applicableCondition: String.raw`Lò xo nhẹ ($m_{\text{lò xo}} \ll m$), biến dạng trong giới hạn đàn hồi Hooke và bỏ qua ma sát/lực cản không khí.`,
      },
      {
        id: 'f-wo-1-3',
        name: 'Con lắc đơn (Góc nhỏ, Góc lớn, Ngoại lực hiệu dụng, Nhiệt độ & Độ cao)',
        latex: String.raw`\ddot{\alpha} + \frac{g}{\ell}\sin\alpha = 0 \quad \xrightarrow{\alpha_0 \ll 1} \quad T_0 = 2\pi\sqrt{\frac{\ell}{g}}, \quad \omega = \sqrt{\frac{g}{\ell}}`,
        corollaries: [
          {
            label: String.raw`Dao động biên độ góc lớn ($\alpha_0$ bất kỳ) & Vận tốc / Lực căng dây`,
            latex: String.raw`T = T_0\left(1 + \frac{1}{16}\alpha_0^2 + \frac{11}{3072}\alpha_0^4 + \dots\right) \quad ; \quad v^2 = 2g\ell(\cos\alpha - \cos\alpha_0) \quad ; \quad T_{\text{dây}} = mg(3\cos\alpha - 2\cos\alpha_0)`,
          },
          {
            label: String.raw`Con lắc đơn chịu thêm ngoại lực không đổi $\vec{F}$ (điện trường đều, lực quán tính, lực đẩy Archimedes)`,
            latex: String.raw`\vec{g}_{\text{hd}} = \vec{g} + \frac{\vec{F}}{m} \quad ; \quad T' = 2\pi\sqrt{\frac{\ell}{g_{\text{hd}}}}`,
          },
          {
            label: String.raw`Độ biến thiên tương đối chu kì theo nhiệt độ $\Delta t$, độ cao $h$ & độ sâu $d$`,
            latex: String.raw`\frac{\Delta T}{T_0} = \frac{1}{2}\alpha_{\text{nở}}\,\Delta t + \frac{h}{R_{\text{TĐ}}} \quad ; \quad \left(\text{ở độ sâu } d < R_{\text{TĐ}}: \frac{\Delta T}{T_0} \approx \frac{d}{2 R_{\text{TĐ}}}\right)`,
          },
        ],
        variables: [
          { symbol: String.raw`\ell`, meaning: 'Chiều dài dây treo không dãn', unit: 'm' },
          { symbol: String.raw`\alpha, \alpha_0`, meaning: 'Li độ góc và biên độ góc (tính bằng radian trong khai triển)', unit: 'rad' },
          { symbol: String.raw`\alpha_{\text{nở}}`, meaning: 'Hệ số nở dài thanh treo con lắc đồng hồ', unit: 'K⁻¹' },
        ],
        applicableCondition: String.raw`Công thức $T_0 = 2\pi\sqrt{\ell/g}$ chính xác khi biên độ góc nhỏ ($\alpha_0 \le 10\degree$); công thức $\Delta T/T_0$ là xấp xỉ bậc nhất khi $\alpha_{\text{nở}}|\Delta t| \ll 1$ và $h \ll R_{\text{TĐ}}$.`,
      },
      {
        id: 'f-wo-1-4',
        name: 'Con lắc vật lí & Con lắc xoắn',
        latex: String.raw`T_{\text{vật lí}} = 2\pi\sqrt{\frac{I}{m g d}} = 2\pi\sqrt{\frac{\ell_{\text{rg}}}{g}} \quad ; \quad T_{\text{xoắn}} = 2\pi\sqrt{\frac{I}{\kappa}}`,
        corollaries: [
          {
            label: String.raw`Chiều dài rút gọn $\ell_{\text{rg}}$ & Định lí Huygens về điểm treo thuận nghịch`,
            latex: String.raw`\ell_{\text{rg}} = \frac{I}{m d} = d + \frac{I_G}{m d} \quad ; \quad d_1 d_2 = \frac{I_G}{m} \implies T(d_1) = T(d_2)`,
          },
        ],
        variables: [
          { symbol: String.raw`I`, meaning: 'Mômen quán tính của vật rắn đối với trục quay', unit: 'kg·m²' },
          { symbol: String.raw`d`, meaning: 'Khoảng cách từ trục quay tới khối tâm $G$', unit: 'm' },
          { symbol: String.raw`\kappa`, meaning: 'Hằng số xoắn (mômen hồi phục trên 1 rad góc xoắn)', unit: 'N·m/rad' },
        ],
        applicableCondition: String.raw`Con lắc vật lí dao động góc nhỏ ($\theta_0 \ll 1\unit{rad}$); con lắc xoắn có mômen hồi phục $\tau = -\kappa\theta$ trong giới hạn đàn hồi xoắn (đúng với cả góc lớn hơn miễn không quá giới hạn đàn hồi dây treo).`,
      },
      {
        id: 'f-wo-1-5',
        name: 'Dao động tắt dần (3 chế độ: Yếu / Tới hạn / Mạnh) & Ma sát khô',
        latex: String.raw`\ddot{x} + 2\beta\dot{x} + \omega_0^2 x = 0 \quad \left(\beta = \frac{b}{2m}, \quad \omega_0 = \sqrt{\frac{k}{m}}\right)`,
        corollaries: [
          {
            label: String.raw`Chế độ 1 — Tắt dần yếu ($\beta < \omega_0$): dao động tắt dần theo hàm mũ`,
            latex: String.raw`x(t) = A_0 e^{-\beta t}\cos(\omega' t + \varphi) \quad ; \quad \omega' = \sqrt{\omega_0^2 - \beta^2} \quad ; \quad \Lambda = \ln\frac{A(t)}{A(t + T')} = \beta T'`,
          },
          {
            label: String.raw`Chế độ 2 — Tắt dần tới hạn ($\beta = \omega_0$) & Chế độ 3 — Tắt dần mạnh ($\beta > \omega_0$)`,
            latex: String.raw`x_{\text{tới hạn}}(t) = (C_1 + C_2 t)e^{-\beta t} \quad ; \quad x_{\text{mạnh}}(t) = C_1 e^{(-\beta + \sqrt{\beta^2 - \omega_0^2})t} + C_2 e^{(-\beta - \sqrt{\beta^2 - \omega_0^2})t}`,
          },
          {
            label: String.raw`Tắt dần do ma sát trượt khô không đổi $F_{\text{ms}} = \mu mg$ (con lắc lò xo ngang)`,
            latex: String.raw`\Delta A_{\text{nửa chu kì}} = \frac{2\mu m g}{k} \quad ; \quad \Delta A_{\text{1 chu kì}} = \frac{4\mu m g}{k}`,
          },
        ],
        variables: [
          { symbol: String.raw`b, \beta`, meaning: 'Hệ số lực cản nhớt ($F_c = -b v$) và hệ số tắt dần ($\\beta = b/2m$)', unit: 'N·s/m ; s⁻¹' },
          { symbol: String.raw`\Lambda`, meaning: 'Giảm lượng logarit (logarithmic decrement)', unit: 'không thứ nguyên' },
        ],
        applicableCondition: String.raw`Phương trình vi phân tuyến tính đúng khi lực cản nhớt tỉ lệ bậc nhất với vận tốc $\vec{F}_c = -b\vec{v}$ (tốc độ nhỏ, chảy tầng).`,
      },
      {
        id: 'f-wo-1-6',
        name: 'Dao động cưỡng bức, Cộng hưởng & Hệ số phẩm chất Q (Quality Factor)',
        latex: String.raw`\ddot{x} + 2\beta\dot{x} + \omega_0^2 x = \frac{F_0}{m}\cos(\Omega t) \quad \Rightarrow \quad A(\Omega) = \frac{F_0 / m}{\sqrt{(\omega_0^2 - \Omega^2)^2 + 4\beta^2\Omega^2}}`,
        corollaries: [
          {
            label: String.raw`Độ trễ pha $\delta$, Tần số cộng hưởng biên độ $\Omega_r$ & Cộng hưởng công suất`,
            latex: String.raw`\tan\delta = \frac{2\beta\Omega}{\omega_0^2 - \Omega^2} \quad ; \quad \Omega_{r,\text{biên độ}} = \sqrt{\omega_0^2 - 2\beta^2} \quad ; \quad \Omega_{r,\text{công suất}} = \omega_0`,
          },
          {
            label: String.raw`Hệ số phẩm chất $Q$ (Quality Factor) & Độ rộng đường cong cộng hưởng $\Delta\Omega$`,
            latex: String.raw`Q = \frac{\omega_0}{2\beta} = \frac{\omega_0}{\Delta\Omega_{\text{FWHM}}} = 2\pi\frac{W}{|\Delta W_T|}`,
          },
        ],
        variables: [
          { symbol: String.raw`F_0, \Omega`, meaning: 'Biên độ và tần số góc của ngoại lực tuần hoàn', unit: 'N ; rad/s' },
          { symbol: String.raw`Q`, meaning: 'Hệ số phẩm chất đặc trưng độ sắc nét của đỉnh cộng hưởng', unit: 'không thứ nguyên' },
        ],
        applicableCondition: String.raw`Biểu thức $A(\Omega)$ mô tả chế độ dao động cưỡng bức ổn định (sau khi phần tắt dần tự do đã triệt tiêu); cộng hưởng biên độ chỉ có đỉnh tại $\Omega_r > 0$ khi $\omega_0 > \sqrt{2}\beta$.`,
      },
      {
        id: 'f-wo-1-7',
        name: 'Dao động liên kết & Mode chuẩn (Normal Modes)',
        latex: String.raw`\mathbf{M}\ddot{\mathbf{q}} + \mathbf{K}\mathbf{q} = \mathbf{0} \quad \implies \quad \det(\mathbf{K} - \omega^2\mathbf{M}) = 0`,
        corollaries: [
          {
            label: String.raw`Hai con lắc lò xo giống nhau ($m, k$) liên kết bởi lò xo độ cứng $k_c$`,
            latex: String.raw`\omega_1 = \sqrt{\frac{k}{m}} \ (\text{mode đối xứng: } x_1 = x_2) \quad ; \quad \omega_2 = \sqrt{\frac{k + 2k_c}{m}} \ (\text{mode phản đối xứng: } x_1 = -x_2)`,
          },
          {
            label: String.raw`Nghiệm tổng quát chồng chất hai mode chuẩn (hiện tượng truyền năng lượng tuần hoàn)`,
            latex: String.raw`x_{1,2}(t) = C_1\cos(\omega_1 t + \varphi_1) \pm C_2\cos(\omega_2 t + \varphi_2)`,
          },
        ],
        variables: [
          { symbol: String.raw`\mathbf{M}, \mathbf{K}`, meaning: 'Ma trận khối lượng (động năng) và ma trận độ cứng (thế năng)', unit: 'kg ; N/m' },
          { symbol: String.raw`\omega_1, \omega_2`, meaning: 'Các tần số góc riêng của các mode dao động chuẩn', unit: 'rad/s' },
        ],
        applicableCondition: String.raw`Dao động biên độ nhỏ quanh vị trí cân bằng bền (thế năng khai triển tới bậc 2 dạng toàn phương xác định dương).`,
      },
    ],
    applicableConditions: [
      String.raw`Các kết quả tuyến tính giả thiết lực hồi phục tỉ lệ bậc nhất với độ lệch; khi biên độ rất lớn xuất hiện dao động phi tuyến (bộ dao động Duffing, tần số phụ thuộc biên độ).`,
    ],
    pitfalls: [
      String.raw`Tần số góc cộng hưởng BIÊN ĐỘ $\Omega_r = \sqrt{\omega_0^2 - 2\beta^2}$ hơi nhỏ hơn $\omega_0$, chỉ tiến tới $\omega_0$ khi tắt dần rất yếu ($Q \gg 1$); còn cộng hưởng VẬN TỐC và CÔNG SUẤT luôn xảy ra đúng tại $\Omega = \omega_0$.`,
      String.raw`Khi con lắc lò xo treo thẳng đứng có $A > \Delta\ell_0$, lực đàn hồi cực tiểu bằng $0$ (tại vị trí lò xo không biến dạng), KHÔNG phải $k(\Delta\ell_0 - A) < 0$.`,
    ],
    examples: [
      {
        id: 'ex-wo-1-1',
        title: 'Hai tần số mode chuẩn của hệ hai vật liên kết bằng ba lò xo',
        problem: String.raw`Hai vật khối lượng $m = 0,5\unit{kg}$ đặt trên mặt phẳng ngang không ma sát, mỗi vật nối với tường bằng lò xo độ cứng $k = 50\unit{N/m}$ và nối với nhau bằng lò xo liên kết $k_c = 75\unit{N/m}$. Tính hai tần số góc riêng $\omega_1, \omega_2$ của hai mode chuẩn.`,
        solution: String.raw`1) Mode đối xứng (hai vật dao động cùng pha $x_1 = x_2$, lò xo giữa không biến dạng):
$$\omega_1 = \sqrt{\frac{k}{m}} = \sqrt{\frac{50}{0,5}} = 10\unit{rad/s}.$$
2) Mode phản đối xứng (hai vật dao động ngược pha $x_1 = -x_2$, trung điểm lò xo giữa đứng yên):
$$\omega_2 = \sqrt{\frac{k + 2k_c}{m}} = \sqrt{\frac{50 + 2 \cdot 75}{0,5}} = \sqrt{400} = 20\unit{rad/s}.$$`,
        answer: String.raw`$\omega_1 = 10\unit{rad/s}$, $\omega_2 = 20\unit{rad/s}$`,
      },
    ],
    relatedTopic: 'Dao động cơ',
    tags: ['dao động', 'con lắc', 'tắt dần', 'cộng hưởng', 'hệ số Q', 'mode chuẩn', 'dao động liên kết'],
  },

  // =========================================================================
  // NHÓM 2: SÓNG CƠ & ÂM HỌC
  // =========================================================================
  {
    id: 'enc-wo-2-song-co-am-hoc',
    grade: 11,
    domainId: 'oscillations-waves',
    level: 'olympiad',
    chapterId: 'enc-wo-c2',
    chapterTitle: 'Dao động & Sóng 2 · Sóng cơ, Giao thoa, Sóng dừng & Âm học',
    title: 'Sóng cơ & Âm học: d\'Alembert, Newton–Laplace, Giao thoa, Sóng dừng, Vận tốc nhóm, Doppler, Mach & Trở kháng âm',
    summary: String.raw`Hệ thống toàn diện về lan truyền sóng đàn hồi và âm học: phương trình sóng d'Alembert, công thức tốc độ sóng trong dây/rắn/lỏng/khí (Newton–Laplace), năng lượng–cường độ–mức cường độ âm (dB)–trở kháng âm, giao thoa hai nguồn pha bất kì, sóng dừng, vận tốc pha–nhóm, phách âm, hiệu ứng Doppler và nón xung kích Mach.`,
    keyPoints: [
      String.raw`Phương trình sóng d'Alembert tuyến tính cho phép nguyên lí chồng chất sóng: hai sóng gặp nhau không làm biến dạng nhau mà cộng đại số li độ tại vùng giao thoa.`,
      String.raw`Tốc độ truyền sóng chỉ phụ thuộc bản chất đàn hồi và mật độ quán tính của môi trường truyền dẫn (và nhiệt độ đối với chất khí), không phụ thuộc biên độ hay tần số trong môi trường không tán sắc.`,
      String.raw`Trong môi trường tán sắc ($\omega(k)$ phi tuyến), năng lượng và thông tin của bó sóng truyền đi với vận tốc nhóm $v_g = \dv{\omega}{k}$, khác với vận tốc pha $v_p = \omega/k$.`,
      String.raw`Trở kháng âm $Z = \rho v$ quyết định tỉ lệ năng lượng âm phản xạ và truyền qua mặt phân cách hai môi trường — cơ sở của siêu âm y học (dùng gel khớp trở kháng).`,
    ],
    formulas: [
      {
        id: 'f-wo-2-1',
        name: 'Phương trình sóng d\'Alembert & Phương trình sóng phẳng điều hòa',
        latex: String.raw`\frac{\partial^2 u}{\partial t^2} = v^2 \frac{\partial^2 u}{\partial x^2} \quad \left(\text{3D: } \nabla^2 u = \frac{1}{v^2}\frac{\partial^2 u}{\partial t^2}\right)`,
        corollaries: [
          {
            label: String.raw`Phương trình sóng phẳng điều hòa truyền theo chiều $+Ox$, bước sóng $\lambda$ & số sóng $k$`,
            latex: String.raw`u(x, t) = A\cos(\omega t - k x + \varphi_0) = A\cos\left[2\pi\left(\frac{t}{T} - \frac{x}{\lambda}\right) + \varphi_0\right] \quad ; \quad \lambda = v T = \frac{v}{f}, \quad k = \frac{2\pi}{\lambda}`,
          },
        ],
        variables: [
          { symbol: String.raw`u(x, t)`, meaning: 'Li độ dao động của phần tử môi trường tại tọa độ $x$, thời điểm $t$', unit: 'm' },
          { symbol: String.raw`\lambda, k`, meaning: 'Bước sóng và số sóng góc ($k = 2\\pi/\\lambda$)', unit: 'm ; rad/m' },
          { symbol: String.raw`v`, meaning: 'Tốc độ truyền pha của sóng trong môi trường', unit: 'm/s' },
        ],
        applicableCondition: String.raw`Môi trường đồng chất, đẳng hướng, đàn hồi tuyến tính, không tán sắc và không hấp thụ năng lượng (sóng biên độ nhỏ).`,
      },
      {
        id: 'f-wo-2-2',
        name: 'Tốc độ truyền sóng trên dây, trong Chất rắn, Chất lỏng & Chất khí (Newton–Laplace)',
        latex: String.raw`v_{\text{dây}} = \sqrt{\frac{T}{\mu}} \quad ; \quad v_{\text{khí}} = \sqrt{\frac{\gamma p}{\rho}} = \sqrt{\frac{\gamma R T_{\text{K}}}{M}}`,
        corollaries: [
          {
            label: String.raw`Sóng dọc trong thanh rắn ($E$), sóng ngang trong rắn ($G$) & sóng âm trong chất lỏng ($K$)`,
            latex: String.raw`v_{\text{dọc, thanh}} = \sqrt{\frac{E}{\rho}} \quad ; \quad v_{\text{ngang, rắn}} = \sqrt{\frac{G}{\rho}} \quad ; \quad v_{\text{lỏng}} = \sqrt{\frac{K}{\rho}}`,
          },
          {
            label: String.raw`Sóng dọc trong khối rắn vô hạn 3D (có tính hiệu ứng Poisson $\nu$)`,
            latex: String.raw`v_{\text{dọc, khối}} = \sqrt{\frac{K + \frac{4}{3}G}{\rho}} = \sqrt{\frac{E(1 - \nu)}{\rho(1 + \nu)(1 - 2\nu)}}`,
          },
        ],
        variables: [
          { symbol: String.raw`T, \mu`, meaning: 'Lực căng dây và khối lượng riêng dài của dây ($\\mu = m/\\ell$)', unit: 'N ; kg/m' },
          { symbol: String.raw`\gamma = C_p/C_V`, meaning: 'Chỉ số đoạn nhiệt của chất khí (không khí: $\\gamma \\approx 1,4$)', unit: 'không thứ nguyên' },
          { symbol: String.raw`T_{\text{K}}, M`, meaning: 'Nhiệt độ tuyệt đối Kelvin và khối lượng mol của khí', unit: 'K ; kg/mol' },
        ],
        applicableCondition: String.raw`Công thức Newton–Laplace xem nén dãn âm thanh trong khí là quá trình đoạn nhiệt (chính xác với âm nghe được) và khí tuân theo mô hình khí lí tưởng.`,
      },
      {
        id: 'f-wo-2-3',
        name: 'Năng lượng, Cường độ sóng, Mức cường độ âm (dB) & Trở kháng âm',
        latex: String.raw`I = \frac{\mathcal{P}}{4\pi r^2} = \frac{1}{2}\rho v\omega^2 A^2 = \frac{p_0^2}{2 Z} \quad ; \quad L(\text{dB}) = 10\log_{10}\left(\frac{I}{I_0}\right)`,
        corollaries: [
          {
            label: String.raw`Trở kháng âm $Z$ & Hệ số phản xạ / truyền qua cường độ âm vuông góc`,
            latex: String.raw`Z = \rho v \quad ; \quad R_I = \left(\frac{Z_2 - Z_1}{Z_2 + Z_1}\right)^2 \quad ; \quad T_I = \frac{4 Z_1 Z_2}{(Z_1 + Z_2)^2}`,
          },
          {
            label: String.raw`Hiệu mức cường độ âm tại hai khoảng cách $r_1, r_2$ từ nguồn điểm đẳng hướng`,
            latex: String.raw`L_2 - L_1 = 10\log_{10}\left(\frac{I_2}{I_1}\right) = 20\log_{10}\left(\frac{r_1}{r_2}\right)`,
            note: String.raw`Ngưỡng nghe chuẩn tại $1000\unit{Hz}$: $I_0 = 10^{-12}\unit{W/m^2}$.`,
          },
        ],
        variables: [
          { symbol: String.raw`I, L`, meaning: 'Cường độ sóng (công suất trên $1\\unit{m^2}$) và mức cường độ âm', unit: 'W/m² ; dB' },
          { symbol: String.raw`p_0`, meaning: 'Biên độ áp suất âm thanh dư', unit: 'Pa' },
          { symbol: String.raw`Z`, meaning: 'Trở kháng âm đặc trưng của môi trường ($1\\unit{Rayl} = 1\\unit{kg/(m^2\\cdot s)}$)', unit: 'Pa·s/m' },
        ],
        applicableCondition: String.raw`Biểu thức $I = \mathcal{P}/(4\pi r^2)$ giả thiết nguồn điểm phát sóng cầu đẳng hướng trong môi trường không hấp thụ năng lượng âm.`,
      },
      {
        id: 'f-wo-2-4',
        name: 'Giao thoa 2 nguồn kết hợp (Cùng pha / Ngược pha / Lệch pha bất kì)',
        latex: String.raw`A_M = \sqrt{A_1^2 + A_2^2 + 2 A_1 A_2\cos\left(\Delta\varphi_0 + \frac{2\pi(d_1 - d_2)}{\lambda}\right)} \quad (\Delta\varphi_0 = \varphi_2 - \varphi_1)`,
        corollaries: [
          {
            label: String.raw`Hai nguồn cùng pha ($\Delta\varphi_0 = 0$)`,
            latex: String.raw`\text{Cực đại: } d_2 - d_1 = k\lambda \quad ; \quad \text{Cực tiểu: } d_2 - d_1 = \left(k + \frac{1}{2}\right)\lambda \quad (k \in \mathbb{Z})`,
          },
          {
            label: String.raw`Hai nguồn ngược pha ($\Delta\varphi_0 = \pi$)`,
            latex: String.raw`\text{Cực đại: } d_2 - d_1 = \left(k + \frac{1}{2}\right)\lambda \quad ; \quad \text{Cực tiểu: } d_2 - d_1 = k\lambda \quad (k \in \mathbb{Z})`,
          },
          {
            label: String.raw`Hai nguồn lệch pha bất kì $\Delta\varphi_0 = \varphi_2 - \varphi_1$`,
            latex: String.raw`\text{Cực đại: } d_2 - d_1 = \left(k + \frac{\Delta\varphi_0}{2\pi}\right)\lambda \quad ; \quad \text{Cực tiểu: } d_2 - d_1 = \left(k + \frac{1}{2} + \frac{\Delta\varphi_0}{2\pi}\right)\lambda`,
          },
        ],
        variables: [
          { symbol: String.raw`d_1, d_2`, meaning: 'Khoảng cách từ hai nguồn kết hợp $S_1, S_2$ tới điểm khảo sát $M$', unit: 'm' },
          { symbol: String.raw`\Delta\varphi_0`, meaning: 'Hiệu pha ban đầu giữa nguồn 2 và nguồn 1', unit: 'rad' },
        ],
        applicableCondition: String.raw`Hai nguồn phải là nguồn kết hợp: cùng tần số, cùng phương dao động và hiệu pha ban đầu $\Delta\varphi_0$ không đổi theo thời gian.`,
      },
      {
        id: 'f-wo-2-5',
        name: 'Sóng dừng trên dây & trong Ống sáo (2 đầu cố định & 1 đầu cố định – 1 đầu tự do)',
        latex: String.raw`u(x, t) = 2 A\sin(k x)\cos(\omega t) \quad ; \quad A_M = 2 A\left|\sin\left(\frac{2\pi d_{\text{nút}}}{\lambda}\right)\right| = 2 A\left|\cos\left(\frac{2\pi d_{\text{bụng}}}{\lambda}\right)\right|`,
        corollaries: [
          {
            label: String.raw`Dây 2 đầu cố định (hoặc ống sáo hở 2 đầu): chiều dài $\ell$ & các họa âm $f_k$`,
            latex: String.raw`\ell = k\frac{\lambda}{2} \quad ; \quad f_k = k\frac{v}{2\ell} = k f_1 \quad (k = 1, 2, 3,\dots)`,
          },
          {
            label: String.raw`Dây 1 đầu cố định – 1 đầu tự do (hoặc ống sáo kín 1 đầu): chỉ có họa âm lẻ`,
            latex: String.raw`\ell = (2k + 1)\frac{\lambda}{4} \quad ; \quad f_k = (2k + 1)\frac{v}{4\ell} = (2k + 1) f_1 \quad (k = 0, 1, 2,\dots)`,
          },
        ],
        variables: [
          { symbol: String.raw`\ell`, meaning: 'Chiều dài dây căng hoặc cột không khí cộng hưởng', unit: 'm' },
          { symbol: String.raw`f_1, f_k`, meaning: 'Âm cơ bản (họa âm bậc 1) và họa âm bậc $k$', unit: 'Hz' },
        ],
        applicableCondition: String.raw`Sóng tới và sóng phản xạ có cùng tần số và biên độ xấp xỉ nhau (bỏ qua suy hao dọc dây); khoảng cách giữa hai nút hoặc hai bụng liên tiếp luôn bằng $\lambda/2$.`,
      },
      {
        id: 'f-wo-2-6',
        name: 'Vận tốc pha, Vận tốc nhóm & Hiện tượng Phách âm (Beats)',
        latex: String.raw`v_p = \frac{\omega}{k} \quad ; \quad v_g = \dv{\omega}{k} = v_p - \lambda\dv{v_p}{\lambda} \quad ; \quad f_{\text{phách}} = |f_1 - f_2|`,
        corollaries: [
          {
            label: String.raw`Chồng chất 2 sóng âm cùng biên độ có tần số gần nhau $f_1 \approx f_2$ (phách âm)`,
            latex: String.raw`u(t) = 2 A\cos\left(\pi(f_1 - f_2)t\right)\cos\left(\pi(f_1 + f_2)t\right)`,
          },
        ],
        variables: [
          { symbol: String.raw`v_p, v_g`, meaning: 'Vận tốc pha (truyền mặt đẳng pha) và vận tốc nhóm (truyền năng lượng bó sóng)', unit: 'm/s' },
          { symbol: String.raw`f_{\text{phách}}`, meaning: 'Số lần cường độ âm đạt cực đại trong 1 giây', unit: 'Hz' },
        ],
        applicableCondition: String.raw`Công thức $v_g = \dv{\omega}{k}$ áp dụng cho bó sóng hẹp phổ ($\Delta k \ll k$) trong môi trường tán sắc yếu; tai người nghe rõ phách âm khi $|f_1 - f_2| \lesssim 15\unit{Hz}$.`,
      },
      {
        id: 'f-wo-2-7',
        name: 'Hiệu ứng Doppler (Sóng cơ & Điện từ) & Góc nón xung kích Mach',
        latex: String.raw`f' = f\frac{v \pm v_o}{v \mp v_s} \quad ; \quad \sin\theta_M = \frac{v}{v_s} = \frac{1}{M} \quad \left(M = \frac{v_s}{v} > 1\right)`,
        corollaries: [
          {
            label: String.raw`Doppler sóng cơ tổng quát khi vận tốc hợp góc $\theta_o, \theta_s$ với phương nối nguồn – máy thu`,
            latex: String.raw`f' = f\frac{v + v_o\cos\theta_o}{v - v_s\cos\theta_s}`,
          },
          {
            label: String.raw`Doppler tương đối tính cho sóng điện từ / ánh sáng (tiến lại gần $\beta = v/c$)`,
            latex: String.raw`f' = f\sqrt{\frac{1 + \beta}{1 - \beta}} \quad \left(\text{ra xa: } f' = f\sqrt{\frac{1 - \beta}{1 + \beta}}\right)`,
          },
        ],
        variables: [
          { symbol: String.raw`v, v_o, v_s`, meaning: 'Tốc độ sóng trong môi trường, tốc độ máy thu và tốc độ nguồn', unit: 'm/s' },
          { symbol: String.raw`M, \theta_M`, meaning: 'Số Mach và nửa góc mở của mặt nón sóng xung kích Mach', unit: '— ; rad (°)' },
        ],
        applicableCondition: String.raw`Doppler âm học cổ điển yêu cầu $v_s < v$ và tính vận tốc đối với môi trường đứng yên; khi $v_s > v$ xuất hiện sóng xung kích siêu thanh (nón Mach).`,
      },
    ],
    applicableConditions: [
      String.raw`Sóng cơ cần môi trường vật chất đàn hồi để lan truyền, KHÔNG truyền được trong chân không; sóng ngang chỉ truyền trong chất rắn và trên mặt thoáng chất lỏng.`,
    ],
    pitfalls: [
      String.raw`Khi tăng mức cường độ âm thêm $3\unit{dB}$, cường độ âm $I$ tăng xấp xỉ GẤP ĐÔI ($10^{0,3} \approx 2$); tăng thêm $20\unit{dB}$ nghĩa là $I$ tăng $100$ lần (khoảng cách giảm $10$ lần).`,
      String.raw`Phân biệt dấu trong phương trình sóng truyền chiều $+Ox$: $u = A\cos(\omega t - kx)$ (dấu TRỪ trước $kx$, vì điểm ở xa nguồn hơn dao động TRỄ pha hơn).`,
    ],
    examples: [
      {
        id: 'ex-wo-2-1',
        title: 'Góc nón Mach của máy bay phản lực siêu thanh',
        problem: String.raw`Một máy bay phản lực bay ngang với tốc độ $v_s = 680\unit{m/s}$ trong không khí có tốc độ truyền âm $v = 340\unit{m/s}$. Tính số Mach và nửa góc mở $\theta_M$ của mặt nón sóng xung kích.`,
        solution: String.raw`Số Mach: $M = \frac{v_s}{v} = \frac{680}{340} = 2,0$ (Mach 2).
Nửa góc mở nón Mach:
$$\sin\theta_M = \frac{1}{M} = 0,5 \Rightarrow \theta_M = 30\degree.$$`,
        answer: String.raw`$M = 2$, $\theta_M = 30\degree$`,
      },
    ],
    relatedTopic: 'Sóng cơ',
    tags: ['sóng cơ', 'd-alembert', 'newton-laplace', 'giao thoa', 'sóng dừng', 'vận tốc nhóm', 'doppler', 'mach', 'trở kháng âm'],
  },

  // =========================================================================
  // NHÓM 3: QUANG HÌNH HỌC
  // =========================================================================
  {
    id: 'enc-wo-3-quang-hinh',
    grade: 11,
    domainId: 'optics-photonics',
    level: 'olympiad',
    chapterId: 'enc-wo-c3',
    chapterTitle: 'Quang học 1 · Quang hình học, Lăng kính, Ma trận ABCD & Dụng cụ quang',
    title: 'Quang hình học toàn diện: Fermat, Snell, Lăng kính, Gương cầu, Thấu kính, Ma trận ABCD & Dụng cụ quang học',
    summary: String.raw`Hệ thống hóa đầy đủ Quang hình học từ nền tảng nguyên lí biến phân Fermat tới quang học ma trận đại học: phản xạ–khúc xạ Snell, phản xạ toàn phần, bản mặt song song, lăng kính & góc lệch cực tiểu, gương cầu, thấu kính mỏng & công thức Lensmaker, công thức Newton, hệ hai thấu kính, ma trận truyền tia ABCD và độ bội giác các kính quang học.`,
    keyPoints: [
      String.raw`Nguyên lí Fermat khẳng định ánh sáng truyền giữa hai điểm theo đường đi làm dừng quang lộ $L = \int n\,\mathrm{d}s$ — suy ra trực tiếp cả định luật truyền thẳng, phản xạ và khúc xạ Snell.`,
      String.raw`Tia sáng qua lăng kính đặt trong không khí luôn bị lệch về phía đáy lăng kính; góc lệch đạt cực tiểu $D_{\min}$ khi đường đi tia sáng đối xứng ($i_1 = i_2$, $r_1 = r_2 = A/2$).`,
      String.raw`Phương pháp ma trận truyền tia $2\times 2$ (Ma trận ABCD) cho phép tính nhanh mọi hệ quang học đồng trục gồm nhiều thấu kính, mặt cầu và khoảng không gian tự do.`,
      String.raw`Độ bội giác $G$ của kính lúp, kính hiển vi và kính thiên văn đo tỉ số góc trông ảnh qua kính so với góc trông trực tiếp vật bằng mắt thường.`,
    ],
    formulas: [
      {
        id: 'f-wo-3-1',
        name: 'Nguyên lí Fermat, Định luật Phản xạ – Khúc xạ Snell & Phản xạ toàn phần',
        latex: String.raw`\delta\int_A^B n(\vec{r})\,\mathrm{d}s = 0 \quad \implies \quad i' = i \quad ; \quad n_1\sin i = n_2\sin r`,
        corollaries: [
          {
            label: String.raw`Điều kiện phản xạ toàn phần ($n_1 > n_2$ và $i \ge i_{\text{gh}}$) & Chiết suất tuyệt đối`,
            latex: String.raw`\sin i_{\text{gh}} = \frac{n_2}{n_1} \quad ; \quad n = \frac{c}{v}`,
          },
        ],
        variables: [
          { symbol: String.raw`n_1, n_2`, meaning: 'Chiết suất tuyệt đối của môi trường chứa tia tới và tia khúc xạ', unit: 'không thứ nguyên' },
          { symbol: String.raw`i, r, i_{\text{gh}}`, meaning: 'Góc tới, góc khúc xạ và góc giới hạn phản xạ toàn phần', unit: 'rad (°)' },
        ],
        applicableCondition: String.raw`Môi trường trong suốt đẳng hướng, kích thước vật cản/mặt giới hạn lớn hơn rất nhiều bước sóng ánh sáng ($d \gg \lambda$).`,
      },
      {
        id: 'f-wo-3-2',
        name: 'Bản mặt song song & Hệ 4 công thức Lăng kính (Góc lệch cực tiểu)',
        latex: String.raw`\sin i_1 = n\sin r_1 \quad ; \quad \sin i_2 = n\sin r_2 \quad ; \quad A = r_1 + r_2 \quad ; \quad D = i_1 + i_2 - A`,
        corollaries: [
          {
            label: String.raw`Điều kiện góc lệch cực tiểu $D_{\min}$ ($i_1 = i_2, r_1 = r_2 = A/2$) & Lăng kính góc nhỏ`,
            latex: String.raw`\sin\left(\frac{D_{\min} + A}{2}\right) = n\sin\left(\frac{A}{2}\right) \quad ; \quad D_{\text{góc nhỏ}} \approx (n - 1)A`,
          },
          {
            label: String.raw`Bản mặt song song bề dày $e$, chiết suất $n$: độ dịch tia $d_{\text{lệch}}$ & độ nâng ảnh $\Delta x$`,
            latex: String.raw`d_{\text{lệch}} = e\frac{\sin(i - r)}{\cos r} \quad ; \quad \Delta x_{\text{gần trục}} = e\left(1 - \frac{1}{n}\right)`,
          },
        ],
        variables: [
          { symbol: String.raw`A, D`, meaning: 'Góc chiết quang của lăng kính và góc lệch tia ló so với tia tới', unit: 'rad (°)' },
          { symbol: String.raw`e`, meaning: 'Bề dày của bản mặt song song', unit: 'm' },
        ],
        applicableCondition: String.raw`Lăng kính đặt trong không khí ($n_{\text{mt}} = 1$, nếu trong môi trường khác thay $n \to n_{\text{lk}}/n_{\text{mt}}$); tia ló tồn tại khi $r_2 < i_{\text{gh}}$.`,
      },
      {
        id: 'f-wo-3-3',
        name: 'Gương cầu, Thấu kính mỏng, Công thức Lensmaker & Công thức Newton',
        latex: String.raw`\frac{1}{f} = \frac{1}{d} + \frac{1}{d'} \quad ; \quad k = -\frac{d'}{d} = \frac{f}{f - d} \quad ; \quad x\cdot x' = f^2`,
        corollaries: [
          {
            label: String.raw`Công thức Nhà làm thấu kính (Lensmaker) & Tiêu cự Gương cầu`,
            latex: String.raw`D = \frac{1}{f} = \left(\frac{n_{\text{tk}}}{n_{\text{mt}}} - 1\right)\left(\frac{1}{R_1} + \frac{1}{R_2}\right) \quad ; \quad f_{\text{gương cầu}} = \frac{R}{2}`,
            note: String.raw`Quy ước THPT: mặt lồi $R > 0$, mặt lõm $R < 0$, mặt phẳng $R = \infty$; gương cầu lõm $f > 0$, gương cầu lồi $f < 0$.`,
          },
          {
            label: String.raw`Hệ hai thấu kính ghép sát ($a = 0$) & Hệ hai thấu kính đồng trục cách nhau $a$ (Gullstrand)`,
            latex: String.raw`D_{\text{sát}} = D_1 + D_2 \quad ; \quad \frac{1}{f_{\text{hệ}}} = \frac{1}{f_1} + \frac{1}{f_2} - \frac{a}{f_1 f_2} \quad ; \quad k_{\text{hệ}} = k_1 k_2`,
          },
        ],
        variables: [
          { symbol: String.raw`f, D`, meaning: 'Tiêu cự và độ tụ ($1\\unit{dp} = 1\\unit{m^{-1}}$)', unit: 'm ; dp' },
          { symbol: String.raw`d, d'`, meaning: 'Khoảng cách đại số vật và ảnh đến quang tâm (hoặc đỉnh gương)', unit: 'm' },
          { symbol: String.raw`x, x'`, meaning: 'Tọa độ vật và ảnh tính từ hai tiêu điểm chính ($x = d - f, x\' = d\' - f$)', unit: 'm' },
        ],
        applicableCondition: String.raw`Điều kiện tương điểm cận trục (tia sáng gần trục chính, góc nghiêng nhỏ $\sin\theta \approx \theta$) và bề dày thấu kính rất nhỏ so với $R_1, R_2, |f|$.`,
      },
      {
        id: 'f-wo-3-4',
        name: 'Quang học Ma trận — Ma trận truyền tia ABCD (Ray Transfer Matrix)',
        latex: String.raw`\begin{pmatrix} y_2 \\ \theta_2 \end{pmatrix} = \begin{pmatrix} A & B \\ C & D \end{pmatrix} \begin{pmatrix} y_1 \\ \theta_1 \end{pmatrix} \quad \left(\det M = AD - BC = \frac{n_1}{n_2}\right)`,
        corollaries: [
          {
            label: String.raw`Các ma trận phần tử cơ bản: truyền tự do $d$, thấu kính mỏng $f$, gương cầu $R$`,
            latex: String.raw`M_{\text{truyền}}(d) = \begin{pmatrix} 1 & d \\ 0 & 1 \end{pmatrix} \quad ; \quad M_{\text{TK}}(f) = \begin{pmatrix} 1 & 0 \\ -1/f & 1 \end{pmatrix} \quad ; \quad M_{\text{gương}}(R) = \begin{pmatrix} 1 & 0 \\ -2/R & 1 \end{pmatrix}`,
          },
          {
            label: String.raw`Ghép nhiều phần tử quang học nối tiếp (từ phần tử $1$ đến $N$)`,
            latex: String.raw`M_{\text{tổng}} = M_N M_{N-1} \cdots M_2 M_1 \quad ; \quad \text{Điều kiện tạo ảnh: } B_{\text{tổng}} = 0`,
          },
        ],
        variables: [
          { symbol: String.raw`y, \theta`, meaning: 'Độ cao tia sáng so với trục quang và góc nghiêng nhỏ của tia', unit: 'm ; rad' },
          { symbol: String.raw`A, B, C, D`, meaning: '4 phần tử của ma trận truyền tia ($C = -1/f_{\\text{hệ}}$)', unit: '— ; m ; m⁻¹ ; —' },
        ],
        applicableCondition: String.raw`Áp dụng trong phép xấp xỉ cận trục ($\tan\theta \approx \sin\theta \approx \theta$) cho hệ quang học đồng trục đối xứng tròn xoay.`,
      },
      {
        id: 'f-wo-3-5',
        name: 'Độ bội giác Dụng cụ quang học: Kính lúp, Kính hiển vi & Kính thiên văn',
        latex: String.raw`G = \frac{\tan\alpha}{\tan\alpha_0} \approx \frac{\alpha}{\alpha_0}`,
        corollaries: [
          {
            label: String.raw`Kính lúp (ngắm chừng ở vô cực và ngắm chừng ở cực cận $C_C$)`,
            latex: String.raw`G_\infty = \frac{\text{Đ}}{f} \quad ; \quad G_{C_C} = |k_{C_C}| = \frac{\text{Đ}}{f} + 1 \quad (\text{mắt đặt sát kính})`,
          },
          {
            label: String.raw`Kính hiển vi (vật kính $f_1$, thị kính $f_2$, độ dài quang học $\delta = O_1 O_2 - f_1 - f_2$)`,
            latex: String.raw`G_\infty = |k_1| G_2 = \frac{\delta \cdot \text{Đ}}{f_1 f_2}`,
          },
          {
            label: String.raw`Kính thiên văn khúc xạ (vật kính $f_1 \gg$ thị kính $f_2$, ngắm chừng vô cực)`,
            latex: String.raw`G_\infty = \frac{f_1}{f_2} \quad ; \quad L = O_1 O_2 = f_1 + f_2`,
          },
        ],
        variables: [
          { symbol: String.raw`\text{Đ}`, meaning: 'Khoảng cực cận của mắt tốt (quy ước chuẩn $\\text{Đ} = 25\\unit{cm}$)', unit: 'm' },
          { symbol: String.raw`\delta`, meaning: 'Độ dài quang học (khoảng cách giữa $F_1\'$ và $F_2$) của kính hiển vi', unit: 'm' },
        ],
        applicableCondition: String.raw`Ngắm chừng ở vô cực giúp mắt không phải điều tiết, độ bội giác $G_\infty$ không phụ thuộc vị trí đặt mắt sau thị kính.`,
      },
    ],
    applicableConditions: [
      String.raw`Quang hình học bỏ qua hiện tượng nhiễu xạ và giao thoa; độ phân giải thực tế của kính hiển vi và kính thiên văn luôn bị giới hạn bởi nhiễu xạ (tiêu chuẩn Rayleigh).`,
    ],
    pitfalls: [
      String.raw`Nhầm thứ tự nhân ma trận ABCD: tia đi qua $M_1$ trước rồi $M_2$ sau thì ma trận tổng là $M_2 M_1$ (nhân từ phải sang trái).`,
      String.raw`Trong công thức kính thiên văn ngắm chừng vô cực $G_\infty = f_1/f_2$, tiêu cự vật kính $f_1$ ở TỬ SỐ và rất lớn, ngược với kính hiển vi ($f_1$ rất nhỏ).`,
    ],
    examples: [
      {
        id: 'ex-wo-3-1',
        title: 'Tính chiết suất thủy tinh từ góc lệch cực tiểu của lăng kính',
        problem: String.raw`Một lăng kính tam giác đều có góc chiết quang $A = 60\degree$ đặt trong không khí. Khi chiếu tia sáng đơn sắc vào lăng kính, đo được góc lệch cực tiểu $D_{\min} = 30\degree$. Tính chiết suất $n$ của lăng kính.`,
        solution: String.raw`Áp dụng công thức góc lệch cực tiểu:
$$n = \frac{\sin\left(\frac{D_{\min} + A}{2}\right)}{\sin\left(\frac{A}{2}\right)} = \frac{\sin\left(\frac{30\degree + 60\degree}{2}\right)}{\sin 30\degree} = \frac{\sin 45\degree}{\sin 30\degree} = \frac{\sqrt{2}/2}{1/2} = \sqrt{2} \approx 1,414.$$`,
        answer: String.raw`$n = \sqrt{2} \approx 1,414$`,
      },
    ],
    relatedTopic: 'Sóng cơ',
    tags: ['quang hình', 'fermat', 'snell', 'lăng kính', 'thấu kính', 'lensmaker', 'ma trận ABCD', 'kính hiển vi', 'kính thiên văn'],
  },

  // =========================================================================
  // NHÓM 4: QUANG HỌC SÓNG
  // =========================================================================
  {
    id: 'enc-wo-4-quang-hoc-song',
    grade: 11,
    domainId: 'optics-photonics',
    level: 'modern',
    chapterId: 'enc-wo-c4',
    chapterTitle: 'Quang học 2 · Giao thoa, Nhiễu xạ Fraunhofer & Phân cực ánh sáng',
    title: 'Quang học Sóng toàn diện: Young, Bản mỏng, Newton, Michelson, Fabry–Pérot, Nhiễu xạ, Rayleigh & Fresnel',
    summary: String.raw`Bao quát trọn vẹn bản chất sóng điện từ của ánh sáng: giao thoa khe Young (vân trùng, ánh sáng trắng, bản mỏng), giao thoa bản mỏng & vân tròn Newton, giao thoa kế Michelson & Fabry–Pérot, nhiễu xạ Fraunhofer (1 khe, đĩa Airy, cách tử), tiêu chuẩn phân giải Rayleigh và phân cực ánh sáng (Malus, Brewster, phương trình Fresnel, lưỡng chiết).`,
    keyPoints: [
      String.raw`Hiệu quang lộ $\Delta L = n_2 d_2 - n_1 d_1$ (cộng thêm $\lambda/2$ nếu có sự phản xạ trên môi trường chiết quang hơn) quyết định hoàn toàn điều kiện giao thoa tăng cường hay triệt tiêu.`,
      String.raw`Đặt bản mỏng song song dày $e$, chiết suất $n$ trước một khe Young làm hệ vân dịch chuyển về phía khe có bản mỏng một đoạn $\Delta x = \frac{(n-1)eD}{a}$.`,
      String.raw`Tiêu chuẩn Rayleigh $\theta_{\min} = 1,22\frac{\lambda}{D}$ đặt giới hạn vật lí cơ bản cho khả năng phân biệt hai nguồn điểm gần nhau của mọi ống kính và kính thiên văn.`,
      String.raw`Phương trình Fresnel mô tả chính xác biên độ và hệ số phản xạ của hai thành phần phân cực $s$ (vuông góc) và $p$ (song song mặt phẳng tới); tại góc Brewster, $R_p = 0$.`,
    ],
    formulas: [
      {
        id: 'f-wo-4-1',
        name: 'Giao thoa khe Young toàn diện (Khoảng vân, Vân trùng, Ánh sáng trắng & Bản mỏng)',
        latex: String.raw`i = \frac{\lambda D}{a} \quad ; \quad x_{\text{sáng}} = k i \quad ; \quad x_{\text{tối}} = \left(k + \frac{1}{2}\right)i \quad ; \quad I(x) = 4 I_0\cos^2\left(\frac{\pi a x}{\lambda D}\right)`,
        corollaries: [
          {
            label: String.raw`Vân trùng của hai bức xạ $\lambda_1, \lambda_2$ & Bề rộng quang phổ ánh sáng trắng bậc $k$`,
            latex: String.raw`k_1\lambda_1 = k_2\lambda_2 \implies i_{\text{trùng}} = \text{BCNN}(i_1, i_2) \quad ; \quad \Delta x_k = k\frac{(\lambda_{\text{đỏ}} - \lambda_{\text{tím}})D}{a}`,
          },
          {
            label: String.raw`Độ dịch chuyển hệ vân khi đặt bản mỏng dày $e$, chiết suất $n$ trước 1 khe & trong chất lỏng chiết suất $n_{\text{mt}}$`,
            latex: String.raw`\Delta x_{\text{dịch}} = \frac{(n - 1)e D}{a} \quad ; \quad i' = \frac{i}{n_{\text{mt}}}`,
          },
        ],
        variables: [
          { symbol: String.raw`a, D`, meaning: 'Khoảng cách 2 khe Young và khoảng cách từ 2 khe đến màn', unit: 'm' },
          { symbol: String.raw`i`, meaning: 'Khoảng vân (khoảng cách giữa 2 vân sáng hoặc 2 vân tối liên tiếp)', unit: 'm' },
        ],
        applicableCondition: String.raw`Xấp xỉ góc nhỏ ($a \ll D, |x| \ll D$) và ánh sáng có độ dài kết hợp lớn hơn hiệu quang lộ tối đa.`,
      },
      {
        id: 'f-wo-4-2',
        name: 'Giao thoa Bản mỏng & Hệ vân tròn Newton',
        latex: String.raw`\Delta L_{\text{bản mỏng}} = 2 n e\cos r + \frac{\lambda}{2} \quad ; \quad r_{k,\text{tối}} = \sqrt{k\lambda R}, \quad r_{k,\text{sáng}} = \sqrt{\left(k - \frac{1}{2}\right)\lambda R}`,
        corollaries: [
          {
            label: String.raw`Lớp phủ chống phản xạ tối ưu (anti-reflective coating, $n_0 < n < n_{\text{kính}}$, chiếu vuông góc)`,
            latex: String.raw`n_{\text{tối ưu}} = \sqrt{n_0 n_{\text{kính}}} \quad ; \quad e_{\min} = \frac{\lambda}{4 n}`,
          },
        ],
        variables: [
          { symbol: String.raw`e, n`, meaning: 'Bề dày và chiết suất bản mỏng (màng xà phòng, lớp phủ quang học)', unit: 'm ; —' },
          { symbol: String.raw`R`, meaning: 'Bán kính cong của mặt cầu thấu kính trong thí nghiệm vân tròn Newton', unit: 'm' },
        ],
        applicableCondition: String.raw`Số hạng $+\lambda/2$ xuất hiện khi chỉ một trong hai tia phản xạ bị đảo pha $\pi$ (phản xạ trên môi trường chiết quang hơn); vân tròn Newton xét trong ánh sáng phản xạ với khe không khí rất mỏng ($r_k \ll R$).`,
      },
      {
        id: 'f-wo-4-3',
        name: 'Giao thoa kế Michelson & Giao thoa kế Fabry–Pérot',
        latex: String.raw`2\Delta d = m\lambda \ (\text{Michelson}) \quad ; \quad T(\delta) = \frac{1}{1 + F\sin^2(\delta/2)} \ (\text{Fabry–Pérot})`,
        corollaries: [
          {
            label: String.raw`Hệ số Finesse $\mathcal{F}$, Khoảng phổ tự do (FSR) & Độ phân giải Fabry–Pérot`,
            latex: String.raw`F = \frac{4 R}{(1 - R)^2} \quad ; \quad \mathcal{F} = \frac{\pi\sqrt{R}}{1 - R} \quad ; \quad \Delta\nu_{\text{FSR}} = \frac{c}{2 n L} \quad ; \quad \delta = \frac{4\pi n L\cos\theta}{\lambda}`,
          },
        ],
        variables: [
          { symbol: String.raw`\Delta d`, meaning: 'Độ dịch chuyển gương di động của giao thoa kế Michelson (ứng với $m$ vân dịch chuyển)', unit: 'm' },
          { symbol: String.raw`R, L`, meaning: 'Hệ số phản xạ cường độ hai gương song song và khoảng cách buồng Fabry–Pérot', unit: '— ; m' },
        ],
        applicableCondition: String.raw`Gương phản xạ không hấp thụ ($R + T_{\text{gương}} = 1$) và chùm sáng tới chuẩn trực tốt.`,
      },
      {
        id: 'f-wo-4-4',
        name: 'Nhiễu xạ Fraunhofer (1 khe, Đĩa Airy, Cách tử) & Tiêu chuẩn phân giải Rayleigh',
        latex: String.raw`I_{\text{1 khe}}(\theta) = I_0\left(\frac{\sin\beta}{\beta}\right)^2 \quad \left(\beta = \frac{\pi a\sin\theta}{\lambda}\right) \quad ; \quad a\sin\theta = m\lambda \ (\text{cực tiểu}, m \neq 0)`,
        corollaries: [
          {
            label: String.raw`Nhiễu xạ qua lỗ tròn đường kính $D$ (Đĩa Airy) & Tiêu chuẩn phân giải Rayleigh`,
            latex: String.raw`\sin\theta_{\min} \approx \theta_{\min} = 1,22\frac{\lambda}{D}`,
          },
          {
            label: String.raw`Cách tử nhiễu xạ ($N$ khe, chu kì $d$) & Năng suất phân giải sắc độ`,
            latex: String.raw`d\sin\theta = k\lambda \quad ; \quad R_{\text{sắc độ}} = \frac{\lambda}{\Delta\lambda} = |k| N`,
          },
        ],
        variables: [
          { symbol: String.raw`a, D, d`, meaning: 'Bề rộng 1 khe, đường kính lỗ tròn và chu kì cách tử nhiễu xạ', unit: 'm' },
          { symbol: String.raw`N`, meaning: 'Tổng số khe được chiếu sáng trên cách tử nhiễu xạ', unit: 'khe' },
        ],
        applicableCondition: String.raw`Chế độ nhiễu xạ trường xa Fraunhofer ($L \gg a^2/\lambda$, số Fresnel $F_N \ll 1$, hoặc quan sát trên tiêu diện thấu kính hội tụ).`,
      },
      {
        id: 'f-wo-4-5',
        name: 'Phân cực ánh sáng: Malus, Góc Brewster, Phương trình Fresnel & Lưỡng chiết',
        latex: String.raw`I = I_0\cos^2\alpha \quad ; \quad \tan i_B = \frac{n_2}{n_1} \quad ; \quad r_s = \frac{n_1\cos i - n_2\cos r}{n_1\cos i + n_2\cos r}, \quad r_p = \frac{n_2\cos i - n_1\cos r}{n_2\cos i + n_1\cos r}`,
        corollaries: [
          {
            label: String.raw`Hệ số phản xạ & truyền qua cường độ ($R + T = 1$) và trường hợp chiếu vuông góc ($i = 0$)`,
            latex: String.raw`R_s = |r_s|^2, \quad R_p = |r_p|^2 \quad ; \quad R(i = 0) = \left(\frac{n_1 - n_2}{n_1 + n_2}\right)^2`,
          },
          {
            label: String.raw`Tinh thể lưỡng chiết ($n_o \neq n_e$): Bản phần tư sóng ($\lambda/4$) & Bản nửa sóng ($\lambda/2$)`,
            latex: String.raw`\Delta\varphi = \frac{2\pi}{\lambda}|n_e - n_o| e \quad \Rightarrow \quad e_{\lambda/4} = \frac{\lambda}{4|n_e - n_o|}, \quad e_{\lambda/2} = \frac{\lambda}{2|n_e - n_o|}`,
          },
        ],
        variables: [
          { symbol: String.raw`\alpha`, meaning: 'Góc giữa phương phân cực ánh sáng tới và trục truyền qua kính phân tích', unit: 'rad (°)' },
          { symbol: String.raw`r_s, r_p`, meaning: 'Hệ số phản xạ biên độ Fresnel cho phân cực TE ($s$) và TM ($p$)', unit: 'không thứ nguyên' },
          { symbol: String.raw`n_o, n_e`, meaning: 'Chiết suất tia thường (ordinary) và tia bất thường (extraordinary)', unit: 'không thứ nguyên' },
        ],
        applicableCondition: String.raw`Phương trình Fresnel dạng trên áp dụng cho hai môi trường điện môi trong suốt, không từ tính ($\mu_1 = \mu_2 = 1$), mặt phân cách phẳng nhẵn; tại $i = i_B$ thì $i_B + r = 90\degree$ và $r_p = 0$.`,
      },
    ],
    applicableConditions: [
      String.raw`Quang học sóng cổ điển mô tả chính xác các hiện tượng giao thoa, nhiễu xạ và phân cực khi mật độ photon lớn; ở mức đơn photon cần diễn giải bằng biên độ xác suất Điện động lực học lượng tử (QED).`,
    ],
    pitfalls: [
      String.raw`Đừng nhầm $a\sin\theta = m\lambda$ của nhiễu xạ 1 khe là CỰC TIỂU ($m \neq 0$), trong khi $d\sin\theta = k\lambda$ của cách tử nhiễu xạ lại là CỰC ĐẠI chính!`,
      String.raw`Ánh sáng tự nhiên không phân cực đi qua bản phân cực lí tưởng đầu tiên luôn giảm đi một nửa cường độ ($I_1 = I_0/2$), sau đó mới nhân $\cos^2\alpha$ qua bản phân tích thứ hai.`,
    ],
    examples: [
      {
        id: 'ex-wo-4-1',
        title: 'Độ phân giải góc tối thiểu của Kính thiên văn không gian Hubble',
        problem: String.raw`Gương chính của Kính thiên văn Hubble có đường kính $D = 2,4\unit{m}$. Tính góc phân giải tối thiểu $\theta_{\min}$ theo tiêu chuẩn Rayleigh đối với ánh sáng khả kiến bước sóng $\lambda = 550\unit{nm}$ (theo radian và giây cung).`,
        solution: String.raw`Áp dụng tiêu chuẩn Rayleigh cho đĩa Airy:
$$\theta_{\min} = 1,22\frac{\lambda}{D} = 1,22 \cdot \frac{550\times 10^{-9}}{2,4} \approx 2,80\times 10^{-7}\unit{rad}.$$
Đổi sang giây cung ($1\unit{rad} \approx 206\,265''$): $\theta_{\min} \approx 2,80\times 10^{-7} \cdot 206\,265'' \approx 0,058''$.`,
        answer: String.raw`$\theta_{\min} \approx 2,80\times 10^{-7}\unit{rad} \approx 0,058''$`,
      },
    ],
    relatedTopic: 'Sóng cơ',
    tags: ['giao thoa young', 'bản mỏng', 'vân newton', 'michelson', 'fabry-perot', 'nhiễu xạ', 'rayleigh', 'fresnel', 'lưỡng chiết'],
  },

  // =========================================================================
  // NHÓM 5: QUANG TỬ HỌC & LASER
  // =========================================================================
  {
    id: 'enc-wo-5-quang-tu-laser',
    grade: 12,
    domainId: 'optics-photonics',
    level: 'modern',
    chapterId: 'enc-wo-c5',
    chapterTitle: 'Quang học 3 · Quang tử học, Laser, Chùm tia Gauss & Sợi quang',
    title: 'Quang tử & Laser: Thông lượng Photon, Hệ số Einstein, Cộng hưởng Laser, Chùm tia Gauss & Khẩu độ số NA',
    summary: String.raw`Kết nối lượng tử ánh sáng với công nghệ quang tử hiện đại thế kỷ XXI: công suất–cường độ–áp suất bức xạ của chùm photon, hệ số chuyển mức Einstein ($A_{21}, B_{12}, B_{21}$), điều kiện cộng hưởng và ngưỡng phát Laser, các tham số chùm tia Gauss và khẩu độ số (NA) trong truyền dẫn sợi quang.`,
    keyPoints: [
      String.raw`Chùm sáng công suất $\mathcal{P}$ gồm dòng photon truyền đi với thông lượng $N_{\text{ph}} = \frac{\mathcal{P}\lambda}{hc}$ hạt mỗi giây và gây áp suất bức xạ lên bề mặt chiếu sáng.`,
      String.raw`Einstein chứng minh sự tồn tại tất yếu của phát xạ cưỡng bức ($B_{21}$) bên cạnh hấp thụ ($B_{12}$) và phát xạ tự phát ($A_{21}$); khuếch đại ánh sáng đòi hỏi đảo lộn mật độ trạng thái ($N_2/g_2 > N_1/g_1$).`,
      String.raw`Chùm tia Laser cơ bản ($\text{TEM}_{00}$) không lan truyền theo đường thẳng tuyệt đối mà tuân theo quy luật chùm tia Gauss với độ dài Rayleigh $z_R = \frac{\pi w_0^2}{\lambda}$.`,
      String.raw`Khẩu độ số $\mathrm{NA} = \sqrt{n_1^2 - n_2^2}$ đo khả năng thu nhận ánh sáng vào lõi sợi quang theo cơ chế phản xạ toàn phần.`,
    ],
    formulas: [
      {
        id: 'f-wo-5-1',
        name: 'Công suất, Cường độ, Thông lượng Photon & Áp suất bức xạ chùm sáng',
        latex: String.raw`\varepsilon = h f = \frac{h c}{\lambda} \quad ; \quad I = \frac{\mathcal{P}}{S} = \frac{N_{\text{ph}}}{S}\frac{h c}{\lambda} = \frac{1}{2}\varepsilon_0 c E_0^2`,
        corollaries: [
          {
            label: String.raw`Số photon phát ra trong 1 giây & Áp suất bức xạ lên mặt có hệ số phản xạ $R$`,
            latex: String.raw`N_{\text{ph}} = \frac{\mathcal{P}\lambda}{h c} \quad ; \quad p_{\text{rad}} = \frac{(1 + R)I}{c}`,
            note: String.raw`Mặt hấp thụ hoàn toàn ($R = 0$): $p_{\text{rad}} = I/c$; gương phản xạ hoàn toàn ($R = 1$): $p_{\text{rad}} = 2I/c$.`,
          },
        ],
        variables: [
          { symbol: String.raw`\mathcal{P}, I`, meaning: 'Công suất quang học và cường độ (độ rọi năng lượng) chùm sáng', unit: 'W ; W/m²' },
          { symbol: String.raw`N_{\text{ph}}`, meaning: 'Số photon đi qua tiết diện $S$ trong 1 giây', unit: 's⁻¹' },
          { symbol: String.raw`p_{\text{rad}}`, meaning: 'Áp suất bức xạ tác dụng vuông góc lên bề mặt', unit: 'Pa' },
        ],
        applicableCondition: String.raw`Áp dụng cho chùm sáng đơn sắc (hoặc gần đơn sắc) bước sóng $\lambda$ chiếu vuông góc trong chân không.`,
      },
      {
        id: 'f-wo-5-2',
        name: 'Hệ số Einstein (A₂₁, B₁₂, B₂₁) & Điều kiện đảo lộn mật độ Laser',
        latex: String.raw`g_1 B_{12} = g_2 B_{21} \quad ; \quad \frac{A_{21}}{B_{21}} = \frac{8\pi h \nu^3}{c^3} \quad ; \quad \frac{N_2}{g_2} > \frac{N_1}{g_1}`,
        corollaries: [
          {
            label: String.raw`Phương trình tốc độ chuyển mức bức xạ trong trường mật độ phổ năng lượng $u(\nu)$`,
            latex: String.raw`\dv{N_2}{t} = -A_{21} N_2 - B_{21} u(\nu) N_2 + B_{12} u(\nu) N_1`,
          },
          {
            label: String.raw`Tỉ số phát xạ tự phát / phát xạ cưỡng bức ở cân bằng nhiệt $T$`,
            latex: String.raw`\frac{A_{21}}{B_{21} u(\nu)} = \exp\left(\frac{h\nu}{k_B T}\right) - 1`,
          },
        ],
        variables: [
          { symbol: String.raw`A_{21}`, meaning: 'Hệ số phát xạ tự phát (nghịch đảo thời gian sống tự phát $\\tau_{\\text{sp}} = 1/A_{21}$)', unit: 's⁻¹' },
          { symbol: String.raw`B_{12}, B_{21}`, meaning: 'Hệ số hấp thụ kích thích và phát xạ cưỡng bức Einstein', unit: 'm³/(J·s²)' },
          { symbol: String.raw`g_1, g_2`, meaning: 'Độ suy biến lượng tử của mức năng lượng thấp $E_1$ và cao $E_2$', unit: 'không thứ nguyên' },
        ],
        applicableCondition: String.raw`Hệ nguyên tử 2 mức tương tác với bức xạ điện từ trong môi trường chân không ($n = 1$); để đạt đảo lộn mật độ liên tục cần bơm năng lượng trong hệ 3 mức hoặc 4 mức.`,
      },
      {
        id: 'f-wo-5-3',
        name: 'Điều kiện cộng hưởng hốc Laser & Ngưỡng khuếch đại',
        latex: String.raw`L = m\frac{\lambda}{2 n} \quad ; \quad \Delta\nu_{\text{mode}} = \frac{c}{2 n L} \quad ; \quad R_1 R_2 e^{2(\gamma_{\text{th}} - \alpha_i)L} = 1`,
        corollaries: [
          {
            label: String.raw`Hệ số khuếch đại ngưỡng $\gamma_{\text{th}}$ của buồng cộng hưởng gương phẳng`,
            latex: String.raw`\gamma_{\text{th}} = \alpha_i + \frac{1}{2 L}\ln\left(\frac{1}{R_1 R_2}\right)`,
          },
        ],
        variables: [
          { symbol: String.raw`L, n`, meaning: 'Chiều dài hốc cộng hưởng Laser và chiết suất môi trường hoạt chất', unit: 'm ; —' },
          { symbol: String.raw`R_1, R_2`, meaning: 'Hệ số phản xạ của hai gương đầu buồng cộng hưởng', unit: 'không thứ nguyên' },
          { symbol: String.raw`\gamma_{\text{th}}, \alpha_i`, meaning: 'Hệ số khuếch đại ngưỡng và hệ số suy hao nội tại của môi trường', unit: 'm⁻¹' },
        ],
        applicableCondition: String.raw`Áp dụng cho mode dọc trong buồng cộng hưởng tuyến tính Fabry–Pérot ổn định; phát xạ Laser duy trì khi hệ số khuếch đại môi trường $\gamma \ge \gamma_{\text{th}}$.`,
      },
      {
        id: 'f-wo-5-4',
        name: 'Tham số Chùm tia Gauss (Gaussian Beam TEM₀₀)',
        latex: String.raw`w(z) = w_0\sqrt{1 + \left(\frac{z}{z_R}\right)^2} \quad ; \quad z_R = \frac{\pi w_0^2}{\lambda} \quad ; \quad R(z) = z\left[1 + \left(\frac{z_R}{z}\right)^2\right]`,
        corollaries: [
          {
            label: String.raw`Phân bố cường độ ngang $I(r, z)$ & Góc phân kì trường xa $\theta_{\text{div}}$`,
            latex: String.raw`I(r, z) = I_0\left(\frac{w_0}{w(z)}\right)^2 \exp\left(-\frac{2 r^2}{w(z)^2}\right) \quad ; \quad \theta_{\text{div}} = \frac{\lambda}{\pi w_0}`,
          },
          {
            label: String.raw`Pha Gouy dọc theo trục truyền tia $Oz$`,
            latex: String.raw`\zeta(z) = \arctan\left(\frac{z}{z_R}\right)`,
          },
        ],
        variables: [
          { symbol: String.raw`w_0`, meaning: 'Bán kính eo chùm tia (beam waist, tại $z = 0$ nơi cường độ giảm còn $1/e^2$)', unit: 'm' },
          { symbol: String.raw`z_R`, meaning: 'Độ dài Rayleigh (khoảng cách từ eo chùm tới nơi tiết diện chùm tăng gấp đôi)', unit: 'm' },
          { symbol: String.raw`\theta_{\text{div}}`, meaning: 'Nửa góc phân kì của chùm tia Laser ở vùng xa ($z \\gg z_R$)', unit: 'rad' },
        ],
        applicableCondition: String.raw`Nghiệm phương trình sóng Helmholtz cận trục ($\theta_{\text{div}} \ll 1\unit{rad}$, tức $w_0 \gg \lambda$) cho mode cơ bản $\text{TEM}_{00}$.`,
      },
      {
        id: 'f-wo-5-5',
        name: 'Khẩu độ số (NA) & Thông số truyền dẫn Sợi quang',
        latex: String.raw`\mathrm{NA} = n_0\sin\theta_{\max} = \sqrt{n_1^2 - n_2^2} \quad ; \quad V = \frac{2\pi a}{\lambda}\mathrm{NA}`,
        corollaries: [
          {
            label: String.raw`Điều kiện sợi quang đơn mode (Single-Mode Fiber) & Số mode xấp xỉ sợi đa mode`,
            latex: String.raw`\text{Đơn mode: } V < 2,405 \quad ; \quad M_{\text{đa mode}} \approx \frac{V^2}{2}`,
          },
        ],
        variables: [
          { symbol: String.raw`\mathrm{NA}`, meaning: 'Khẩu độ số (Numerical Aperture) đặc trưng nón thu sáng của sợi quang', unit: 'không thứ nguyên' },
          { symbol: String.raw`n_1, n_2`, meaning: 'Chiết suất lõi (core) và lớp vỏ bọc (cladding), với $n_1 > n_2$', unit: 'không thứ nguyên' },
          { symbol: String.raw`a, V`, meaning: 'Bán kính lõi sợi quang và tần số chuẩn hóa (V-number)', unit: 'm ; —' },
        ],
        applicableCondition: String.raw`Sợi quang chiết suất bậc (step-index fiber) thẳng, mặt cắt vuông góc trục sợi, với $n_0$ là chiết suất môi trường ngoài (không khí: $n_0 \approx 1$).`,
      },
    ],
    applicableConditions: [
      String.raw`Sợi quang đơn mode ($V < 2,405$) triệt tiêu tán sắc mode giúp truyền tín hiệu tốc độ cao trên hàng chục km ở cửa sổ viễn thông $\lambda = 1310\unit{nm}$ và $1550\unit{nm}$.`,
    ],
    pitfalls: [
      String.raw`Eo chùm Laser $w_0$ càng nhỏ (hội tụ càng chặt) thì góc phân kì trường xa $\theta_{\text{div}} = \frac{\lambda}{\pi w_0}$ lại càng LỚN (hệ quả nhiễu xạ sóng).`,
      String.raw`Khẩu độ số $\mathrm{NA} = \sqrt{n_1^2 - n_2^2}$ có thể vượt quá $1$ trong kính hiển vi nhúng dầu ($n_0 > 1$), nhưng trong không khí góc thu sáng luôn thỏa $\sin\theta_{\max} = \mathrm{NA}/n_0 \le 1$.`,
    ],
    examples: [
      {
        id: 'ex-wo-5-1',
        title: 'Khẩu độ số và góc thu sáng tối đa của sợi quang viễn thông',
        problem: String.raw`Một sợi quang chiết suất bậc đặt trong không khí ($n_0 = 1$) có lõi chiết suất $n_1 = 1,48$ và vỏ bọc chiết suất $n_2 = 1,46$. Tính khẩu độ số $\mathrm{NA}$ và góc tới cực đại $\theta_{\max}$ để tia sáng truyền được trong lõi sợi quang.`,
        solution: String.raw`Khẩu độ số của sợi quang:
$$\mathrm{NA} = \sqrt{n_1^2 - n_2^2} = \sqrt{1,48^2 - 1,46^2} = \sqrt{0,0588} \approx 0,2425.$$
Góc thu sáng tối đa trong không khí:
$$\sin\theta_{\max} = \mathrm{NA} \approx 0,2425 \Rightarrow \theta_{\max} \approx 14,0\degree.$$`,
        answer: String.raw`$\mathrm{NA} \approx 0,2425$, $\theta_{\max} \approx 14,0\degree$`,
      },
    ],
    relatedTopic: 'Sóng cơ',
    tags: ['quang tử', 'laser', 'hệ số einstein', 'chùm tia gauss', 'rayleigh', 'sợi quang', 'khẩu độ số NA'],
  },
];
