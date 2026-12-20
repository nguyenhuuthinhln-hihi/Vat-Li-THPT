import type { Lesson } from '../../types';

/**
 * Từ điển Công thức Cơ học Toàn diện (THPT GDPT 2018 → Bồi dưỡng HSG/IPhO → Đại học)
 * Toàn bộ công thức LaTeX được chuẩn hóa bằng String.raw và kiểm duyệt bởi scripts/audit-katex.mjs.
 * Gồm đầy đủ 7 đại nhóm:
 *  1. Động học (Thẳng, Rơi tự do, Ném ngang/xiên, Tròn, a_t/a_n, Cực/Trụ/Cầu, Frenet–Serret, Cộng vận tốc/gia tốc)
 *  2. Động lực học & Hệ phi quán tính (3 ĐL Newton, Ma sát nghỉ/trượt/lăn, Đàn hồi, Hướng tâm, Quán tính, Li tâm, Coriolis, Euler)
 *  3. Công – Năng lượng – Động lượng (Công tích phân, Công suất, Động/Thế năng, ĐL động năng, Xung lực, Bảo toàn, Va chạm 1D/2D/mềm, Tsiolkovsky)
 *  4. Cơ học vật rắn (Khối tâm, Mômen lực/động lượng, ĐL II quay, Bảng I chuẩn, Huygens–Steiner, Trục vuông góc, Lăn không trượt, Euler, Con quay)
 *  5. Hấp dẫn & Cơ học thiên thể (Newton, Cường độ & Thế hấp dẫn, 3 ĐL Kepler, Vis-viva, Vận tốc vũ trụ 1–2–3, Giới hạn Roche)
 *  6. Đàn hồi & Chất lưu (Ứng suất, Biến dạng, Hooke, Young/Trượt/Khối, Poisson, Thủy tĩnh, Pascal, Archimedes, Liên tục, Bernoulli, Poiseuille, Stokes, Reynolds, Navier–Stokes, Sức căng, Laplace, Mao dẫn)
 *  7. Cơ học giải tích (Lagrange, Euler–Lagrange, Hamilton, Chính tắc, Ngoặc Poisson, Noether, Virial, Hamilton–Jacobi)
 */
export const MECHANICS_ENCYCLOPEDIA_LESSONS: Lesson[] = [
  // =========================================================================
  // NHÓM 1: ĐỘNG HỌC
  // =========================================================================
  {
    id: 'enc-mech-1-dong-hoc',
    grade: 10,
    domainId: 'classical-mechanics',
    level: 'olympiad',
    chapterId: 'enc-mech-c1',
    chapterTitle: 'Cơ học 1 · Động học chất điểm & Chuyển động cong',
    title: 'Động học toàn diện: Thẳng, Rơi tự do, Ném xiên, Tròn, Hệ tọa độ cong & Frenet–Serret',
    summary: String.raw`Hệ thống toàn bộ phương trình mô tả chuyển động hình học của chất điểm theo thời gian: từ chuyển động thẳng, rơi tự do, ném ngang–ném xiên, chuyển động tròn đến phân tích gia tốc tiếp tuyến–pháp tuyến, hệ tọa độ cực/trụ/cầu, khung trực chuẩn Frenet–Serret và phép cộng vận tốc–gia tốc trong hệ quy chiếu chuyển động.`,
    keyPoints: [
      String.raw`Vận tốc là đạo hàm bậc nhất, gia tốc là đạo hàm bậc hai của vectơ vị trí $\vec{r}(t)$ theo thời gian; độ dịch chuyển là tích phân của vận tốc.`,
      String.raw`Trong chuyển động cong bất kỳ, gia tốc luôn phân tích thành gia tốc tiếp tuyến $\vec{a}_t$ (đổi độ lớn vận tốc) và gia tốc pháp tuyến $\vec{a}_n$ (đổi hướng vận tốc, hướng về tâm cong).`,
      String.raw`Chuyển động ném ngang/ném xiên là sự tổng hợp hai chuyển động độc lập: thẳng đều theo phương ngang $Ox$ và biến đổi đều với gia tốc $-g$ theo phương thẳng đứng $Oy$.`,
      String.raw`Trong hệ quy chiếu quay với vận tốc góc $\vec{\omega}$, biểu thức cộng gia tốc tự động xuất hiện số hạng gia tốc hướng tâm, gia tốc Euler và gia tốc Coriolis $2\vec{\omega}\times\vec{v}'$.`,
    ],
    formulas: [
      {
        id: 'f-mech-1-1',
        name: 'Động học tổng quát & Chuyển động thẳng đều / biến đổi đều',
        latex: String.raw`\vec{v} = \dv{\vec{r}}{t}, \quad \vec{a} = \dv{\vec{v}}{t} = \frac{\mathrm{d}^2\vec{r}}{\mathrm{d}t^2} \quad ; \quad \Delta\vec{r} = \int_{t_1}^{t_2}\vec{v}\,\mathrm{d}t`,
        corollaries: [
          {
            label: 'Chuyển động thẳng đều ($a = 0$)',
            latex: String.raw`x = x_0 + v t \quad ; \quad v = \frac{\Delta x}{\Delta t} = \text{const}`,
          },
          {
            label: String.raw`Chuyển động thẳng biến đổi đều ($a = \text{const}$)`,
            latex: String.raw`v = v_0 + a t \quad ; \quad x = x_0 + v_0 t + \frac{1}{2}a t^2 \quad ; \quad v^2 - v_0^2 = 2 a (x - x_0)`,
          },
          {
            label: 'Sự rơi tự do ($v_0 = 0, a = g$ hướng xuống)',
            latex: String.raw`v = g t \quad ; \quad h = \frac{1}{2}g t^2 \quad ; \quad v = \sqrt{2 g h} \quad ; \quad \Delta s_n = \frac{1}{2}g(2n - 1)\cdot(1\unit{s})^2`,
          },
        ],
        variables: [
          { symbol: String.raw`\vec{r}, x`, meaning: String.raw`Vectơ vị trí và tọa độ trên trục $Ox$`, unit: 'm' },
          { symbol: String.raw`\vec{v}, v_0`, meaning: 'Vận tốc tức thời và vận tốc ban đầu', unit: 'm/s' },
          { symbol: String.raw`\vec{a}, g`, meaning: 'Gia tốc tức thời và gia tốc rơi tự do', unit: 'm/s²' },
          { symbol: String.raw`t`, meaning: 'Thời gian chuyển động', unit: 's' },
        ],
        applicableCondition: String.raw`Định nghĩa vi tích phân đúng mọi lúc; các hệ quả đại số chỉ đúng khi $\vec{a} = \text{const}$ (và rơi tự do bỏ qua lực cản không khí, $h \ll R_{\text{TĐ}}$).`,
      },
      {
        id: 'f-mech-1-2',
        name: 'Chuyển động Ném ngang & Ném xiên trong trường trọng lực đều',
        latex: String.raw`x(t) = (v_0\cos\alpha)\,t \quad ; \quad y(t) = y_0 + (v_0\sin\alpha)\,t - \frac{1}{2}g t^2`,
        corollaries: [
          {
            label: 'Phương trình quỹ đạo parabol $y(x)$ (xuất phát từ gốc $O$)',
            latex: String.raw`y(x) = x\tan\alpha - \frac{g}{2 v_0^2 \cos^2\alpha}x^2`,
          },
          {
            label: 'Độ cao cực đại, Thời gian bay & Tầm bay xa (ném từ mặt đất $y_0 = 0$)',
            latex: String.raw`H_{\max} = \frac{v_0^2\sin^2\alpha}{2g} \quad ; \quad T_{\text{bay}} = \frac{2 v_0\sin\alpha}{g} \quad ; \quad L = \frac{v_0^2\sin(2\alpha)}{g}`,
            note: String.raw`Tầm xa đạt cực đại $L_{\max} = v_0^2/g$ khi góc ném $\alpha = 45\degree$.`,
          },
          {
            label: String.raw`Chuyển động ném ngang từ độ cao $h$ ($\alpha = 0$)`,
            latex: String.raw`y = \frac{g}{2 v_0^2}x^2 \quad ; \quad t_{\text{chạm}} = \sqrt{\frac{2h}{g}} \quad ; \quad L = v_0\sqrt{\frac{2h}{g}} \quad ; \quad v_{\text{chạm}} = \sqrt{v_0^2 + 2gh}`,
          },
        ],
        variables: [
          { symbol: String.raw`v_0, \alpha`, meaning: String.raw`Tốc độ ném ban đầu và góc hợp bởi $\vec{v}_0$ với phương ngang`, unit: 'm/s ; rad (°)' },
          { symbol: String.raw`H_{\max}, L`, meaning: 'Độ cao cực đại và tầm bay xa theo phương ngang', unit: 'm' },
        ],
        applicableCondition: String.raw`Bỏ qua sức cản không khí, độ cong Trái Đất và lực Coriolis; gia tốc trọng trường $\vec{g} = \text{const}$ dọc theo toàn quỹ đạo.`,
      },
      {
        id: 'f-mech-1-3',
        name: 'Chuyển động tròn đều, tròn biến đổi đều & Gia tốc tiếp tuyến – pháp tuyến',
        latex: String.raw`\vec{a} = \vec{a}_t + \vec{a}_n = \dv{v}{t}\,\hat{T} + \frac{v^2}{\rho}\,\hat{N} \quad ; \quad a = \sqrt{a_t^2 + a_n^2}`,
        corollaries: [
          {
            label: String.raw`Chuyển động tròn đều ($\omega = \text{const}, a_t = 0$)`,
            latex: String.raw`v = \omega R \quad ; \quad \omega = \frac{2\pi}{T} = 2\pi f \quad ; \quad a_{\text{ht}} = a_n = \frac{v^2}{R} = \omega^2 R`,
          },
          {
            label: String.raw`Chuyển động tròn biến đổi đều ($\gamma = \dv{\omega}{t} = \text{const}$)`,
            latex: String.raw`\omega = \omega_0 + \gamma t \quad ; \quad \theta = \theta_0 + \omega_0 t + \frac{1}{2}\gamma t^2 \quad ; \quad \omega^2 - \omega_0^2 = 2\gamma\Delta\theta \quad ; \quad a_t = \gamma R`,
          },
        ],
        variables: [
          { symbol: String.raw`\omega, \gamma`, meaning: 'Tốc độ góc và gia tốc góc', unit: 'rad/s ; rad/s²' },
          { symbol: String.raw`a_t, a_n`, meaning: 'Gia tốc tiếp tuyến và gia tốc pháp tuyến (hướng tâm)', unit: 'm/s²' },
          { symbol: String.raw`\rho, R`, meaning: 'Bán kính cong quỹ đạo (bằng $R$ với đường tròn)', unit: 'm' },
        ],
        applicableCondition: String.raw`Phân tích $\vec{a} = \vec{a}_t + \vec{a}_n$ đúng cho mọi quỹ đạo cong trơn khả vi bậc 2; các hệ thức đại số góc chỉ đúng khi $\gamma = \text{const}$.`,
      },
      {
        id: 'f-mech-1-4',
        name: 'Vận tốc & Gia tốc trong Tọa độ Cực, Tọa độ Trụ và Tọa độ Cầu',
        latex: String.raw`\vec{v}_{\text{cực}} = \dot{r}\hat{e}_r + r\dot{\varphi}\hat{e}_\varphi \quad ; \quad \vec{a}_{\text{cực}} = (\ddot{r} - r\dot{\varphi}^2)\hat{e}_r + (r\ddot{\varphi} + 2\dot{r}\dot{\varphi})\hat{e}_\varphi`,
        corollaries: [
          {
            label: String.raw`Tọa độ trụ $(\rho, \varphi, z)$ trong không gian 3D`,
            latex: String.raw`\vec{v} = \dot{\rho}\hat{e}_\rho + \rho\dot{\varphi}\hat{e}_\varphi + \dot{z}\hat{e}_z \quad ; \quad \vec{a} = (\ddot{\rho} - \rho\dot{\varphi}^2)\hat{e}_\rho + (\rho\ddot{\varphi} + 2\dot{\rho}\dot{\varphi})\hat{e}_\varphi + \ddot{z}\hat{e}_z`,
          },
          {
            label: String.raw`Tọa độ cầu $(r, \theta, \varphi)$ (với $\theta$ là góc cực, $\varphi$ là góc phương vị)`,
            latex: String.raw`\vec{v} = \dot{r}\hat{e}_r + r\dot{\theta}\hat{e}_\theta + r\sin\theta\,\dot{\varphi}\hat{e}_\varphi`,
          },
          {
            label: String.raw`Gia tốc trong tọa độ cầu $(r, \theta, \varphi)$`,
            latex: String.raw`\begin{aligned} a_r &= \ddot{r} - r\dot{\theta}^2 - r\dot{\varphi}^2\sin^2\theta \\ a_\theta &= r\ddot{\theta} + 2\dot{r}\dot{\theta} - r\dot{\varphi}^2\sin\theta\cos\theta \\ a_\varphi &= r\ddot{\varphi}\sin\theta + 2\dot{r}\dot{\varphi}\sin\theta + 2r\dot{\theta}\dot{\varphi}\cos\theta \end{aligned}`,
          },
        ],
        variables: [
          { symbol: String.raw`r, \rho`, meaning: 'Khoảng cách xuyên tâm (cầu/cực và trụ)', unit: 'm' },
          { symbol: String.raw`\theta, \varphi`, meaning: String.raw`Góc cực ($0 \le \theta \le \pi$) và góc phương vị ($0 \le \varphi < 2\pi$)`, unit: 'rad' },
          { symbol: String.raw`\hat{e}_r, \hat{e}_\theta, \hat{e}_\varphi`, meaning: 'Các vectơ đơn vị cơ sở trực chuẩn địa phương', unit: 'không thứ nguyên' },
        ],
        applicableCondition: String.raw`Áp dụng tại mọi điểm không suy biến ($r > 0$, $\sin\theta \neq 0$ đối với hệ cầu; $\rho > 0$ đối với hệ cực/trụ).`,
      },
      {
        id: 'f-mech-1-5',
        name: 'Hệ thức Frenet–Serret cho đường cong không gian',
        latex: String.raw`\dv{\hat{T}}{s} = \kappa\hat{N} \quad ; \quad \dv{\hat{N}}{s} = -\kappa\hat{T} + \tau\hat{B} \quad ; \quad \dv{\hat{B}}{s} = -\tau\hat{N}`,
        corollaries: [
          {
            label: String.raw`Độ cong $\kappa$, Bán kính cong $\rho$ & Độ xoắn $\tau$ theo tham số thời gian $t$`,
            latex: String.raw`\kappa = \frac{1}{\rho} = \frac{|\vec{v}\times\vec{a}|}{v^3} \quad ; \quad \tau = \frac{(\vec{v}\times\vec{a})\cdot\dot{\vec{a}}}{|\vec{v}\times\vec{a}|^2} \quad ; \quad \hat{B} = \hat{T}\times\hat{N}`,
          },
        ],
        variables: [
          { symbol: String.raw`\hat{T}, \hat{N}, \hat{B}`, meaning: 'Tam diện động trực chuẩn: Tiếp tuyến, Pháp tuyến chính, Phó pháp tuyến', unit: 'không thứ nguyên' },
          { symbol: String.raw`\kappa, \tau`, meaning: 'Độ cong (curvature) và độ xoắn (torsion) của quỹ đạo', unit: 'm⁻¹' },
          { symbol: String.raw`s`, meaning: 'Tọa độ cung dọc theo đường cong quỹ đạo', unit: 'm' },
        ],
        applicableCondition: String.raw`Quỹ đạo là đường cong trơn chính quy khả vi cấp 3 với tốc độ $v > 0$ và độ cong $\kappa > 0$ (không có điểm uốn).`,
      },
      {
        id: 'f-mech-1-6',
        name: 'Công thức cộng vận tốc & cộng gia tốc trong hệ quy chiếu tổng quát',
        latex: String.raw`\vec{v} = \vec{v}' + \vec{v}_0 + \vec{\omega}\times\vec{r}' \quad ; \quad \vec{a} = \vec{a}' + \vec{a}_0 + \dot{\vec{\omega}}\times\vec{r}' + \vec{\omega}\times(\vec{\omega}\times\vec{r}') + 2\vec{\omega}\times\vec{v}'`,
        corollaries: [
          {
            label: String.raw`Hệ quy chiếu chuyển động tịnh tiến ($\vec{\omega} = \vec{0}$ — phép biến đổi Galileo)`,
            latex: String.raw`\vec{v}_{13} = \vec{v}_{12} + \vec{v}_{23} \quad ; \quad \vec{a}_{13} = \vec{a}_{12} + \vec{a}_{23}`,
          },
          {
            label: 'Toán tử đạo hàm vectơ bất kỳ giữa hệ quán tính và hệ quay',
            latex: String.raw`\left(\dv{\vec{A}}{t}\right)_{\text{cố định}} = \left(\dv{\vec{A}}{t}\right)_{\text{quay}} + \vec{\omega}\times\vec{A}`,
          },
        ],
        variables: [
          { symbol: String.raw`\vec{v}', \vec{a}'`, meaning: 'Vận tốc và gia tốc tương đối trong hệ quy chiếu động', unit: 'm/s ; m/s²' },
          { symbol: String.raw`\vec{v}_0, \vec{a}_0`, meaning: 'Vận tốc và gia tốc gốc tọa độ $O\'$ của hệ động', unit: 'm/s ; m/s²' },
          { symbol: String.raw`\vec{\omega}, \dot{\vec{\omega}}`, meaning: 'Vectơ vận tốc góc và gia tốc góc của hệ động', unit: 'rad/s ; rad/s²' },
        ],
        applicableCondition: String.raw`Thuộc giới hạn cơ học phi tương đối tính ($v \ll c$, thời gian tuyệt đối $t = t'$); khi tốc độ gần $c$ phải dùng phép cộng vận tốc Lorentz.`,
      },
    ],
    applicableConditions: [
      String.raw`Toàn bộ động học cổ điển giả thiết không gian Euclid 3 chiều và thời gian tuyệt đối (chính xác khi $v \ll c$).`,
      String.raw`Các hệ thức ném xiên lý tưởng bỏ qua lực cản khí động học (tỉ lệ $v$ hoặc $v^2$) và hiệu ứng Magnus.`,
    ],
    pitfalls: [
      String.raw`Nhầm lẫn tốc độ trung bình $v_{\text{tb}} = s/\Delta t$ với độ lớn vận tốc trung bình $|\Delta\vec{r}|/\Delta t$ khi vật đổi chiều chuyển động.`,
      String.raw`Quên rằng tại đỉnh cao nhất của quỹ đạo ném xiên, vận tốc KHÔNG bằng $0$ mà nằm ngang với $v = v_0\cos\alpha$, và gia tốc vẫn bằng $g$ hướng thẳng đứng xuống dưới.`,
    ],
    examples: [
      {
        id: 'ex-mech-1-1',
        title: 'Bán kính cong tại đỉnh quỹ đạo ném xiên',
        problem: String.raw`Một vật được ném xiên từ mặt đất với tốc độ ban đầu $v_0 = 20\unit{m/s}$ hợp với phương ngang góc $\alpha = 60\degree$. Lấy $g = 10\unit{m/s^2}$. Tính tầm bay xa $L$ và bán kính cong $\rho$ của quỹ đạo tại điểm cao nhất.`,
        solution: String.raw`1) Tầm bay xa:
$$L = \frac{v_0^2\sin(2\alpha)}{g} = \frac{20^2 \cdot \sin 120\degree}{10} = 40 \cdot \frac{\sqrt{3}}{2} = 20\sqrt{3} \approx 34,64\unit{m}.$$
2) Tại đỉnh quỹ đạo, vận tốc chỉ còn thành phần ngang $v = v_0\cos 60\degree = 10\unit{m/s}$, còn gia tốc $\vec{g}$ vuông góc hoàn toàn với $\vec{v}$ nên $a_n = g$.
Suy ra bán kính cong tại đỉnh:
$$\rho = \frac{v^2}{a_n} = \frac{10^2}{10} = 10\unit{m}.$$`,
        answer: String.raw`$L \approx 34,64\unit{m}$, $\rho = 10\unit{m}$`,
      },
    ],
    relatedTopic: 'Động học',
    tags: ['động học', 'ném xiên', 'tọa độ cực', 'tọa độ cầu', 'frenet-serret', 'cộng vận tốc', 'gia tốc pháp tuyến'],
  },

  // =========================================================================
  // NHÓM 2: ĐỘNG LỰC HỌC & HỆ PHI QUÁN TÍNH
  // =========================================================================
  {
    id: 'enc-mech-2-dong-luc-hoc',
    grade: 10,
    domainId: 'classical-mechanics',
    level: 'olympiad',
    chapterId: 'enc-mech-c2',
    chapterTitle: 'Cơ học 2 · Động lực học Newton & Hệ quy chiếu phi quán tính',
    title: 'Động lực học Newton, Ma sát nghỉ–trượt–lăn, Lực đàn hồi & Các lực quán tính (Li tâm, Coriolis, Euler)',
    summary: String.raw`Trình bày đầy đủ 3 định luật Newton, bản chất các lực cơ học thường gặp (ma sát nghỉ/trượt/lăn, đàn hồi, hướng tâm) và mở rộng phương trình động lực học sang hệ quy chiếu phi quán tính chuyển động tịnh tiến hoặc quay bất kỳ với đầy đủ 4 lực quán tính.`,
    keyPoints: [
      String.raw`Định luật II Newton dạng tổng quát $\vec{F} = \dv{\vec{p}}{t}$ đúng cả khi khối lượng thay đổi theo thời gian (như tên lửa) lẫn trong cơ học tương đối tính.`,
      String.raw`Lực ma sát nghỉ có độ lớn tự điều chỉnh từ $0$ đến giá trị cực đại $\mu_n N$ để ngăn sự trượt tương đối; khi đã trượt, lực ma sát trượt có độ lớn không đổi $\mu_t N$.`,
      String.raw`Trong hệ quy chiếu quay (như Trái Đất), muốn áp dụng định luật II Newton phải bổ sung lực li tâm, lực Coriolis (làm lệch dòng khí/sông ở hai bán cầu và xoay mặt phẳng dao động con lắc Foucault) và lực Euler (khi $\dot{\vec{\omega}} \neq \vec{0}$).`,
    ],
    formulas: [
      {
        id: 'f-mech-2-1',
        name: 'Ba định luật Newton trong hệ quy chiếu quán tính',
        latex: String.raw`\sum \vec{F} = \dv{\vec{p}}{t} \quad ; \quad \vec{F}_{12} = -\vec{F}_{21}`,
        corollaries: [
          {
            label: String.raw`Định luật I (Nguyên lí quán tính) khi $\sum\vec{F} = \vec{0}$`,
            latex: String.raw`\sum \vec{F} = \vec{0} \iff \vec{v} = \text{const}`,
          },
          {
            label: String.raw`Định luật II cho vật có khối lượng không đổi ($m = \text{const}$)`,
            latex: String.raw`\sum \vec{F} = m\vec{a}`,
          },
        ],
        variables: [
          { symbol: String.raw`\vec{F}`, meaning: 'Hợp lực tác dụng lên chất điểm', unit: 'N' },
          { symbol: String.raw`\vec{p} = m\vec{v}`, meaning: 'Vectơ động lượng của chất điểm', unit: 'kg·m/s' },
          { symbol: String.raw`m`, meaning: 'Khối lượng quán tính của vật', unit: 'kg' },
        ],
        applicableCondition: String.raw`Nghiệm đúng trực tiếp trong hệ quy chiếu quán tính; dạng $\vec{F} = m\vec{a}$ yêu cầu $m = \text{const}$ và $v \ll c$.`,
      },
      {
        id: 'f-mech-2-2',
        name: 'Lực ma sát nghỉ, Ma sát trượt & Ma sát lăn',
        latex: String.raw`0 \le F_{\text{msn}} \le \mu_n N \quad ; \quad F_{\text{mst}} = \mu_t N \quad ; \quad F_{\text{msl}} = \frac{k_l}{R} N = \mu_l N`,
        corollaries: [
          {
            label: String.raw`Điều kiện cân bằng trên mặt phẳng nghiêng góc $\alpha$`,
            latex: String.raw`\tan\alpha \le \mu_n \quad (\text{góc ma sát giới hạn } \varphi_0 = \arctan\mu_n)`,
          },
          {
            label: String.raw`Gia tốc trượt xuống mặt nghiêng góc $\alpha$ có ma sát trượt $\mu_t$`,
            latex: String.raw`a = g(\sin\alpha - \mu_t\cos\alpha)`,
          },
        ],
        variables: [
          { symbol: String.raw`N`, meaning: 'Áp lực (phản lực pháp tuyến) vuông góc mặt tiếp xúc', unit: 'N' },
          { symbol: String.raw`\mu_n, \mu_t`, meaning: String.raw`Hệ số ma sát nghỉ cực đại và hệ số ma sát trượt ($\mu_t \lesssim \mu_n$)`, unit: 'không thứ nguyên' },
          { symbol: String.raw`k_l, R`, meaning: 'Hệ số ma sát lăn (cánh tay đòn biến dạng) và bán kính bánh xe', unit: 'm ; m' },
        ],
        applicableCondition: String.raw`Mô hình Coulomb–Amontons gần đúng cho hai bề mặt rắn khô, tốc độ trượt không quá lớn và áp lực chưa gây biến dạng dẻo bề mặt.`,
      },
      {
        id: 'f-mech-2-3',
        name: 'Lực đàn hồi (Định luật Hooke) & Lực hướng tâm',
        latex: String.raw`\vec{F}_{\text{đh}} = -k\,\Delta\vec{\ell} \quad ; \quad F_{\text{ht}} = m a_n = m\frac{v^2}{R} = m\omega^2 R`,
        corollaries: [
          {
            label: 'Độ cứng hệ lò xo ghép nối tiếp và ghép song song',
            latex: String.raw`\frac{1}{k_{\text{nt}}} = \frac{1}{k_1} + \frac{1}{k_2} \quad ; \quad k_{\text{ss}} = k_1 + k_2 \quad ; \quad k\ell_0 = \text{const}`,
          },
          {
            label: String.raw`Tốc độ an toàn tối đa qua khúc cua phẳng có ma sát nghỉ $\mu_n$ / mặt đường nghiêng góc $\theta$`,
            latex: String.raw`v_{\max, \text{phẳng}} = \sqrt{\mu_n g R} \quad ; \quad v_{\text{nghiêng, không ma sát}} = \sqrt{g R \tan\theta}`,
          },
        ],
        variables: [
          { symbol: String.raw`k`, meaning: 'Độ cứng (hệ số đàn hồi) của lò xo', unit: 'N/m' },
          { symbol: String.raw`\Delta\ell`, meaning: 'Độ biến dạng (dãn hoặc nén) của lò xo', unit: 'm' },
          { symbol: String.raw`F_{\text{ht}}`, meaning: 'Hợp lực theo phương hướng tâm (không phải một loại lực cơ bản riêng)', unit: 'N' },
        ],
        applicableCondition: String.raw`Định luật Hooke chỉ đúng trong giới hạn đàn hồi tỉ lệ của vật liệu và bỏ qua khối lượng lò xo; $F_{\text{ht}}$ áp dụng cho chuyển động tròn bán kính $R$.`,
      },
      {
        id: 'f-mech-2-4',
        name: 'Phương trình Newton trong Hệ phi quán tính: Quán tính, Li tâm, Coriolis & Euler',
        latex: String.raw`m\vec{a}' = \sum\vec{F}_{\text{thực}} + \vec{F}_{\text{qt}} + \vec{F}_{\text{lt}} + \vec{F}_{\text{Cor}} + \vec{F}_{\text{Eu}}`,
        corollaries: [
          {
            label: String.raw`Lực quán tính tịnh tiến (do gia tốc gốc $\vec{a}_0$)`,
            latex: String.raw`\vec{F}_{\text{qt}} = -m\vec{a}_0`,
          },
          {
            label: 'Lực quán tính li tâm (hướng vuông góc ra xa trục quay)',
            latex: String.raw`\vec{F}_{\text{lt}} = -m\,\vec{\omega}\times(\vec{\omega}\times\vec{r}') \quad \Rightarrow \quad F_{\text{lt}} = m\omega^2 r_\perp`,
          },
          {
            label: String.raw`Lực Coriolis (tác dụng lên vật đang chuyển động $\vec{v}'$ trong hệ quay)`,
            latex: String.raw`\vec{F}_{\text{Cor}} = -2m(\vec{\omega}\times\vec{v}')`,
          },
          {
            label: String.raw`Lực Euler (xuất hiện khi tốc độ quay của hệ biến thiên $\dot{\vec{\omega}} \neq \vec{0}$)`,
            latex: String.raw`\vec{F}_{\text{Eu}} = -m(\dot{\vec{\omega}}\times\vec{r}')`,
          },
        ],
        variables: [
          { symbol: String.raw`\vec{a}_0`, meaning: 'Gia tốc tịnh tiến của gốc hệ quy chiếu phi quán tính', unit: 'm/s²' },
          { symbol: String.raw`\vec{\omega}, \dot{\vec{\omega}}`, meaning: 'Vận tốc góc và gia tốc góc của hệ quay', unit: 'rad/s ; rad/s²' },
          { symbol: String.raw`\vec{r}', \vec{v}'`, meaning: 'Vị trí và vận tốc của vật đo trong hệ quy chiếu động', unit: 'm ; m/s' },
        ],
        applicableCondition: String.raw`Các lực quán tính chỉ xuất hiện khi giải bài toán trong hệ quy chiếu phi quán tính (không có phản lực theo định luật III Newton).`,
      },
    ],
    applicableConditions: [
      String.raw`Chỉ sử dụng lực quán tính khi viết phương trình trong hệ phi quán tính; tuyệt đối không cộng thêm lực quán tính khi đang xét trong hệ quy chiếu quán tính.`,
      String.raw`Định luật III Newton chỉ áp dụng cho các lực tương tác vật lí thực giữa hai vật, không áp dụng cho lực quán tính.`,
    ],
    pitfalls: [
      String.raw`Sai lầm kinh điển: gán ngay $F_{\text{msn}} = \mu_n N$ khi vật đang đứng yên! Thực tế $F_{\text{msn}}$ chỉ bằng lực kéo ngoại lực cho đến khi đạt ngưỡng tối đa $\mu_n N$.`,
      String.raw`Nhầm dấu trong công thức lực Coriolis: $\vec{F}_{\text{Cor}} = -2m(\vec{\omega}\times\vec{v}') = +2m(\vec{v}'\times\vec{\omega})$, luôn vuông góc với $\vec{v}'$ nên không sinh công.`,
    ],
    examples: [
      {
        id: 'ex-mech-2-1',
        title: 'Lực Coriolis tác dụng lên vật chuyển động tại Bắc bán cầu',
        problem: String.raw`Một đoàn tàu khối lượng $m = 500\text{ tấn}$ chạy về hướng Bắc với tốc độ $v' = 30\unit{m/s}$ tại vĩ độ $\varphi = 30\degree\text{ Bắc}$. Tính độ lớn thành phần nằm ngang của lực Coriolis ép lên đường ray (lấy tốc độ góc quay Trái Đất $\omega = 7,29\times 10^{-5}\unit{rad/s}$).`,
        solution: String.raw`Thành phần thẳng đứng của vectơ quay Trái Đất tại vĩ độ $\varphi$ là $\omega_z = \omega\sin\varphi$.
Độ lớn thành phần nằm ngang của lực Coriolis (hướng sang phải theo chiều chuyển động ở Bắc bán cầu, tức hướng Đông):
$$F_{\text{Cor, ngang}} = 2 m v' \omega \sin\varphi = 2 \cdot (5\times 10^5) \cdot 30 \cdot 7,29\times 10^{-5} \cdot \sin 30\degree \approx 1094\unit{N}.$$`,
        answer: String.raw`$F_{\text{Cor, ngang}} \approx 1094\unit{N}$ (hướng về phía Đông)`,
      },
    ],
    relatedTopic: 'Động lực học',
    tags: ['newton', 'ma sát', 'lực đàn hồi', 'hướng tâm', 'phi quán tính', 'li tâm', 'coriolis', 'euler'],
  },

  // =========================================================================
  // NHÓM 3: CÔNG – NĂNG LƯỢNG – ĐỘNG LƯỢNG
  // =========================================================================
  {
    id: 'enc-mech-3-cong-nang-luong-dong-luong',
    grade: 10,
    domainId: 'classical-mechanics',
    level: 'olympiad',
    chapterId: 'enc-mech-c3',
    chapterTitle: 'Cơ học 3 · Công, Năng lượng, Động lượng, Va chạm & Tên lửa',
    title: 'Công tích phân, Định lí Động năng, Xung lực, Va chạm 1D/2D & Phương trình Tên lửa Tsiolkovsky',
    summary: String.raw`Tổng hợp đầy đủ các định lí tích phân bậc nhất của cơ học: công cơ học của lực biến thiên, công suất, động năng–thế năng, bảo toàn cơ năng và động lượng, giải tích va chạm đàn hồi 1D/2D, va chạm mềm và động lực học vật có khối lượng biến thiên (phương trình Tsiolkovsky).`,
    keyPoints: [
      String.raw`Công của lực thế (trọng lực, lực đàn hồi, lực hấp dẫn) không phụ thuộc hình dạng đường đi mà chỉ bằng hiệu thế năng điểm đầu trừ điểm cuối: $A = U_1 - U_2$.`,
      String.raw`Định lí biến thiên cơ năng: độ biến thiên tổng cơ năng $W_2 - W_1$ luôn bằng công của toàn bộ các lực không thế (ma sát, lực cản, lực kéo ngoài).`,
      String.raw`Trong mọi va chạm ngắn của hệ cô lập, tổng động lượng luôn bảo toàn; riêng va chạm đàn hồi còn bảo toàn thêm tổng động năng.`,
      String.raw`Phương trình tên lửa Tsiolkovsky cho thấy sự tăng vận tốc phụ thuộc theo hàm logarit của tỉ số khối lượng đầu và cuối $m_0/m$, giải thích vì sao cần tên lửa nhiều tầng.`,
    ],
    formulas: [
      {
        id: 'f-mech-3-1',
        name: 'Công cơ học (Tích phân đường) & Công suất tức thời',
        latex: String.raw`A = \int_{C} \vec{F}\cdot\mathrm{d}\vec{r} \quad ; \quad \mathcal{P} = \dv{A}{t} = \vec{F}\cdot\vec{v}`,
        corollaries: [
          {
            label: 'Công của lực không đổi trên đoạn thẳng $s$',
            latex: String.raw`A = F s \cos\alpha \quad ; \quad \mathcal{P}_{\text{tb}} = \frac{A}{t} \quad ; \quad H = \frac{A_{\text{có ích}}}{A_{\text{toàn phần}}}\cdot 100\%`,
          },
        ],
        variables: [
          { symbol: String.raw`A`, meaning: 'Công cơ học thực hiện dọc theo quỹ đạo $C$', unit: 'J' },
          { symbol: String.raw`\mathcal{P}`, meaning: 'Công suất tức thời', unit: 'W' },
          { symbol: String.raw`H`, meaning: 'Hiệu suất cơ học', unit: '%' },
        ],
        applicableCondition: String.raw`Dạng tích phân $A = \int \vec{F}\cdot\mathrm{d}\vec{r}$ đúng tổng quát cho mọi lực biến thiên trên quỹ đạo cong bất kỳ; $A = Fs\cos\alpha$ chỉ đúng khi $\vec{F} = \text{const}$.`,
      },
      {
        id: 'f-mech-3-2',
        name: 'Động năng, Thế năng trọng trường / đàn hồi & Định lí Động năng',
        latex: String.raw`W_{\text{đ}} = \frac{1}{2}m v^2 = \frac{p^2}{2m} \quad ; \quad \vec{F}_{\text{thế}} = -\nabla U \quad ; \quad \Delta W_{\text{đ}} = \sum A_{\text{tất cả lực}}`,
        corollaries: [
          {
            label: 'Thế năng trọng trường gần mặt đất & Thế năng đàn hồi lò xo',
            latex: String.raw`W_{t,\text{trọng}} = m g z \quad ; \quad W_{t,\text{đh}} = \frac{1}{2}k(\Delta\ell)^2`,
          },
          {
            label: 'Bảo toàn cơ năng & Định lí biến thiên cơ năng',
            latex: String.raw`W = W_{\text{đ}} + W_t = \text{const} \quad (\text{khi } A_{\text{không thế}} = 0) \quad ; \quad W_2 - W_1 = A_{\text{không thế}}`,
          },
        ],
        variables: [
          { symbol: String.raw`W_{\text{đ}}, W_t`, meaning: 'Động năng và thế năng của hệ', unit: 'J' },
          { symbol: String.raw`U`, meaning: 'Hàm thế năng tổng quát trong không gian', unit: 'J' },
        ],
        applicableCondition: String.raw`Định lí động năng đúng cho mọi hệ lực (kể cả lực ma sát); bảo toàn cơ năng chỉ đúng khi công của mọi lực không thế bằng $0$.`,
      },
      {
        id: 'f-mech-3-3',
        name: 'Định lí biến thiên Động lượng – Xung lực & Bảo toàn Động lượng',
        latex: String.raw`\vec{J} = \int_{t_1}^{t_2}\vec{F}\,\mathrm{d}t = \Delta\vec{p} = \vec{p}_2 - \vec{p}_1 \quad ; \quad \sum\vec{F}_{\text{ext}} = \vec{0} \Rightarrow \sum_{i}\vec{p}_i = \text{const}`,
        corollaries: [
          {
            label: String.raw`Xung lượng của lực trung bình $\vec{F}_{\text{tb}}$ tác dụng trong thời gian $\Delta t$`,
            latex: String.raw`\vec{F}_{\text{tb}}\,\Delta t = m\vec{v}_2 - m\vec{v}_1`,
          },
        ],
        variables: [
          { symbol: String.raw`\vec{J}`, meaning: 'Xung lượng (impulse) của lực trong khoảng $[t_1, t_2]$', unit: 'N·s (kg·m/s)' },
          { symbol: String.raw`\vec{p}`, meaning: 'Vectơ động lượng', unit: 'kg·m/s' },
        ],
        applicableCondition: String.raw`Bảo toàn động lượng áp dụng cho hệ kín (tổng ngoại lực bằng $0$), hoặc bảo toàn theo một phương $Ox$ nếu hình chiếu ngoại lực lên phương đó bằng $0$, hoặc trong thời gian va chạm cực ngắn $\Delta t \to 0$.`,
      },
      {
        id: 'f-mech-3-4',
        name: 'Va chạm đàn hồi 1D / 2D & Va chạm mềm (hoàn toàn không đàn hồi)',
        latex: String.raw`v_1' = \frac{(m_1 - m_2)v_1 + 2 m_2 v_2}{m_1 + m_2} \quad ; \quad v_2' = \frac{(m_2 - m_1)v_2 + 2 m_1 v_1}{m_1 + m_2}`,
        corollaries: [
          {
            label: 'Hệ số phục hồi Newton $e$ ($e=1$: đàn hồi; $e=0$: mềm)',
            latex: String.raw`e = -\frac{v_2' - v_1'}{v_2 - v_1} \quad ; \quad 0 \le e \le 1`,
          },
          {
            label: 'Va chạm mềm 1D & Nhiệt lượng tỏa ra (phần cơ năng hao hụt)',
            latex: String.raw`V = \frac{m_1 v_1 + m_2 v_2}{m_1 + m_2} \quad ; \quad Q = \Delta W_{\text{đ, mất}} = \frac{1}{2}\frac{m_1 m_2}{m_1 + m_2}(v_1 - v_2)^2`,
          },
          {
            label: 'Va chạm đàn hồi 2D không xuyên tâm ($m_1 = m_2$, vật 2 đứng yên ban đầu)',
            latex: String.raw`\vec{v}_1' \cdot \vec{v}_2' = 0 \iff \theta_1 + \theta_2 = 90\degree`,
          },
        ],
        variables: [
          { symbol: String.raw`v_1, v_2`, meaning: 'Vận tốc đại số của hai vật ngay trước va chạm 1D', unit: 'm/s' },
          { symbol: String.raw`v_1', v_2'`, meaning: 'Vận tốc sau va chạm của hai vật', unit: 'm/s' },
          { symbol: String.raw`Q`, meaning: 'Phần động năng chuyển thành nhiệt năng / biến dạng khi va chạm mềm', unit: 'J' },
        ],
        applicableCondition: String.raw`Hệ hai vật coi là cô lập trong thời gian va chạm cực ngắn; bỏ qua chuyển động quay (va chạm chất điểm / bi trơn không ma sát).`,
      },
      {
        id: 'f-mech-3-5',
        name: 'Phương trình Meshchersky & Phương trình Tên lửa Tsiolkovsky',
        latex: String.raw`m\dv{\vec{v}}{t} = \vec{F}_{\text{ext}} + \vec{u}_{\text{rel}}\dv{m}{t} \quad ; \quad \Delta v = u \ln\left(\frac{m_0}{m}\right)`,
        corollaries: [
          {
            label: 'Tên lửa phóng thẳng đứng trong trường trọng lực đều $g$ (bỏ qua lực cản)',
            latex: String.raw`v(t) = v_0 + u\ln\left(\frac{m_0}{m(t)}\right) - g t`,
          },
          {
            label: 'Lực đẩy phản lực (Thrust) của động cơ tên lửa',
            latex: String.raw`F_{\text{đẩy}} = u\left|\dv{m}{t}\right|`,
          },
        ],
        variables: [
          { symbol: String.raw`m_0, m`, meaning: 'Khối lượng ban đầu (có nhiên liệu) và khối lượng còn lại của tên lửa', unit: 'kg' },
          { symbol: String.raw`u = |\vec{u}_{\text{rel}}|`, meaning: 'Tốc độ phụt khí tương đối so với thân tên lửa (không đổi)', unit: 'm/s' },
          { symbol: String.raw`\dv{m}{t}`, meaning: 'Tốc độ biến thiên khối lượng tên lửa ($< 0$ khi phụt khí)', unit: 'kg/s' },
        ],
        applicableCondition: String.raw`Công thức $\Delta v = u\ln(m_0/m)$ áp dụng trong không gian tự do ($\vec{F}_{\text{ext}} = \vec{0}$), tốc độ phụt khí $u = \text{const}$ và phi tương đối tính ($u, v \ll c$).`,
      },
    ],
    applicableConditions: [
      String.raw`Khi áp dụng công thức va chạm 1D phải chọn rõ một chiều dương chung và giữ đúng dấu đại số của $v_1, v_2$.`,
      String.raw`Trong phương trình Tsiolkovsky, tốc độ phụt $u$ bắt buộc đo trong hệ quy chiếu gắn với tên lửa, không phải hệ mặt đất.`,
    ],
    pitfalls: [
      String.raw`Nhầm lẫn: trong va chạm mềm, động lượng được bảo toàn nhưng cơ năng KHÔNG bảo toàn (luôn có $Q > 0$ chuyển thành nhiệt).`,
      String.raw`Áp dụng nhầm $\vec{F} = \dv{(m\vec{v})}{t} = m\dv{\vec{v}}{t} + \vec{v}\dv{m}{t}$ cho hệ khối lượng thay đổi mà quên cộng thêm động lượng của luồng khí thoát ra.`,
    ],
    examples: [
      {
        id: 'ex-mech-3-1',
        title: 'Độ tăng vận tốc của tên lửa theo phương trình Tsiolkovsky',
        problem: String.raw`Một tên lửa trong không gian tự do có khối lượng ban đầu $m_0 = 20\text{ tấn}$ (trong đó nhiên liệu chiếm $15\text{ tấn}$), tốc độ phụt khí tương đối $u = 3000\unit{m/s}$. Tính độ tăng vận tốc $\Delta v$ sau khi đốt hết nhiên liệu.`,
        solution: String.raw`Khối lượng vỏ và tải còn lại: $m = 20 - 15 = 5\text{ tấn}$, suy ra tỉ số $\frac{m_0}{m} = 4$.
Áp dụng phương trình Tsiolkovsky:
$$\Delta v = u\ln\left(\frac{m_0}{m}\right) = 3000 \cdot \ln 4 \approx 3000 \cdot 1,3863 \approx 4159\unit{m/s}.$$`,
        answer: String.raw`$\Delta v \approx 4159\unit{m/s}$`,
      },
    ],
    relatedTopic: 'Công – Năng lượng – Công suất',
    tags: ['công', 'năng lượng', 'xung lực', 'động lượng', 'va chạm', 'tsiolkovsky', 'tên lửa'],
  },

  // =========================================================================
  // NHÓM 4: CƠ HỌC VẬT RẮN
  // =========================================================================
  {
    id: 'enc-mech-4-vat-ran',
    grade: 10,
    domainId: 'classical-mechanics',
    level: 'olympiad',
    chapterId: 'enc-mech-c4',
    chapterTitle: 'Cơ học 4 · Cơ học Vật rắn, Mômen quán tính & Con quay',
    title: 'Động lực học Vật rắn, Bảng Mômen quán tính, Huygens–Steiner, Phương trình Euler & Tiến động con quay',
    summary: String.raw`Bao quát trọn vẹn cơ học vật rắn 2D và 3D: định nghĩa khối tâm, mômen lực–mômen động lượng, phương trình quay quanh trục cố định, bảng tra mômen quán tính chuẩn, định lí trục song song/vuông góc, chuyển động lăn không trượt, hệ phương trình Euler 3D và tiến động con quay.`,
    keyPoints: [
      String.raw`Chuyển động phẳng tổng quát của vật rắn là sự chồng chất của chuyển động tịnh tiến khối tâm $G$ và chuyển động quay quanh khối tâm $G$ (định lí Chasles và König).`,
      String.raw`Mômen quán tính $I$ đóng vai trò tương đương khối lượng trong chuyển động quay, phụ thuộc vào khối lượng, hình dạng và vị trí trục quay.`,
      String.raw`Khi tổng mômen ngoại lực bằng $\vec{0}$, vectơ mômen động lượng $\vec{L}$ được bảo toàn cả về độ lớn lẫn phương chiều.`,
      String.raw`Con quay quay nhanh dưới tác dụng mômen trọng lực không đổ ngay mà chuyển động tiến động quanh trục thẳng đứng với tốc độ góc $\Omega_p = \frac{mgd}{I\omega}$.`,
    ],
    formulas: [
      {
        id: 'f-mech-4-1',
        name: 'Khối tâm & Phương trình chuyển động khối tâm',
        latex: String.raw`\vec{r}_G = \frac{1}{M}\sum_i m_i\vec{r}_i = \frac{1}{M}\int \vec{r}\,\mathrm{d}m \quad ; \quad M\vec{a}_G = \sum\vec{F}_{\text{ext}}`,
        corollaries: [
          {
            label: 'Động lượng toàn phần của hệ vật rắn',
            latex: String.raw`\vec{P} = \sum_i m_i\vec{v}_i = M\vec{v}_G`,
          },
        ],
        variables: [
          { symbol: String.raw`\vec{r}_G, \vec{a}_G`, meaning: 'Vị trí và gia tốc của khối tâm $G$', unit: 'm ; m/s²' },
          { symbol: String.raw`M`, meaning: 'Tổng khối lượng vật rắn ($M = \\int \\mathrm{d}m$)', unit: 'kg' },
        ],
        applicableCondition: String.raw`Đúng cho mọi hệ chất điểm và vật rắn tuyệt đối (kể cả vật biến dạng) trong hệ quy chiếu quán tính.`,
      },
      {
        id: 'f-mech-4-2',
        name: 'Mômen lực, Mômen động lượng & Định luật II Newton cho chuyển động quay',
        latex: String.raw`\vec{\tau} = \vec{r}\times\vec{F} \quad ; \quad \vec{L} = \sum_i \vec{r}_i\times\vec{p}_i \quad ; \quad \dv{\vec{L}}{t} = \sum\vec{\tau}_{\text{ext}}`,
        corollaries: [
          {
            label: 'Quay quanh trục cố định (hoặc trục đối xứng chính qua khối tâm)',
            latex: String.raw`\tau = I\gamma = I\dv{\omega}{t} \quad ; \quad L = I\omega \quad ; \quad W_{\text{đ, quay}} = \frac{1}{2}I\omega^2 = \frac{L^2}{2I}`,
          },
          {
            label: 'Công và công suất trong chuyển động quay quanh trục cố định',
            latex: String.raw`A = \int_{\theta_1}^{\theta_2}\tau\,\mathrm{d}\theta \quad ; \quad \mathcal{P} = \tau\omega`,
          },
        ],
        variables: [
          { symbol: String.raw`\vec{\tau}`, meaning: 'Vectơ mômen lực (torque) đối với tâm quay $O$', unit: 'N·m' },
          { symbol: String.raw`\vec{L}`, meaning: 'Vectơ mômen động lượng', unit: 'kg·m²/s' },
          { symbol: String.raw`I`, meaning: 'Mômen quán tính đối với trục quay', unit: 'kg·m²' },
        ],
        applicableCondition: String.raw`Phương trình $\dv{\vec{L}}{t} = \sum\vec{\tau}_{\text{ext}}$ đúng khi lấy tâm $O$ đứng yên trong hệ quán tính hoặc trùng với khối tâm $G$ của vật rắn.`,
      },
      {
        id: 'f-mech-4-3',
        name: 'Bảng Mômen quán tính chuẩn của các vật rắn đồng chất',
        latex: String.raw`I = \sum_i m_i r_{\perp i}^2 = \int r_\perp^2\,\mathrm{d}m`,
        corollaries: [
          {
            label: String.raw`Thanh mảnh đồng chất dài $\ell$ (qua tâm vuông góc / qua một đầu)`,
            latex: String.raw`I_{\text{thanh, tâm}} = \frac{1}{12}m\ell^2 \quad ; \quad I_{\text{thanh, đầu}} = \frac{1}{3}m\ell^2`,
          },
          {
            label: 'Vành tròn mảnh, Đĩa đặc & Hình trụ đặc / rỗng (quanh trục đối xứng)',
            latex: String.raw`I_{\text{vành/trụ rỗng mỏng}} = m R^2 \quad ; \quad I_{\text{đĩa/trụ đặc}} = \frac{1}{2}m R^2 \quad ; \quad I_{\text{trụ rỗng dày}} = \frac{1}{2}m(R_1^2 + R_2^2)`,
          },
          {
            label: 'Quả cầu đặc & Mặt cầu rỗng mỏng (quanh trục đi qua tâm)',
            latex: String.raw`I_{\text{cầu đặc}} = \frac{2}{5}m R^2 \quad ; \quad I_{\text{cầu rỗng}} = \frac{2}{3}m R^2`,
          },
        ],
        variables: [
          { symbol: String.raw`r_\perp`, meaning: 'Khoảng cách vuông góc từ phần tử khối lượng $\\mathrm{d}m$ đến trục quay', unit: 'm' },
          { symbol: String.raw`R, R_1, R_2, \ell`, meaning: 'Bán kính (ngoài, trong) và chiều dài vật rắn', unit: 'm' },
        ],
        applicableCondition: String.raw`Các hệ số chuẩn áp dụng cho vật rắn đồng chất ($\rho = \text{const}$), hình học lý tưởng đối xứng quanh trục nêu rõ.`,
      },
      {
        id: 'f-mech-4-4',
        name: 'Định lí Huygens–Steiner (Trục song song) & Định lí Trục vuông góc',
        latex: String.raw`I = I_G + m d^2 \quad ; \quad I_z = I_x + I_y \ (\text{bản phẳng } Oxy)`,
        corollaries: [
          {
            label: 'Ví dụ áp dụng: Mômen quán tính đĩa mỏng quanh một đường kính',
            latex: String.raw`I_x = I_y = \frac{1}{2}I_z = \frac{1}{4}m R^2`,
          },
        ],
        variables: [
          { symbol: String.raw`I_G`, meaning: 'Mômen quán tính đối với trục song song đi qua khối tâm $G$', unit: 'kg·m²' },
          { symbol: String.raw`d`, meaning: 'Khoảng cách giữa trục quay đang xét và trục song song qua $G$', unit: 'm' },
        ],
        applicableCondition: String.raw`Định lí Huygens–Steiner yêu cầu hai trục song song và một trục bắt buộc đi qua khối tâm $G$; định lí trục vuông góc CHỈ áp dụng cho vật mỏng phẳng nằm hoàn toàn trong mặt phẳng $Oxy$.`,
      },
      {
        id: 'f-mech-4-5',
        name: 'Chuyển động lăn không trượt & Định lí König về động năng',
        latex: String.raw`v_G = \omega R \quad ; \quad a_G = \gamma R \quad ; \quad W_{\text{đ}} = \frac{1}{2}m v_G^2 + \frac{1}{2}I_G\omega^2`,
        corollaries: [
          {
            label: String.raw`Gia tốc khối tâm và điều kiện ma sát nghỉ khi lăn không trượt xuống dốc góc $\alpha$`,
            latex: String.raw`a_G = \frac{g\sin\alpha}{1 + \frac{I_G}{m R^2}} \quad ; \quad \mu_n \ge \frac{\tan\alpha}{1 + \frac{m R^2}{I_G}}`,
          },
        ],
        variables: [
          { symbol: String.raw`v_G, a_G`, meaning: 'Vận tốc và gia tốc khối tâm vật lăn', unit: 'm/s ; m/s²' },
          { symbol: String.raw`R`, meaning: 'Bán kính tiếp xúc lăn của vật tròn', unit: 'm' },
        ],
        applicableCondition: String.raw`Điểm tiếp xúc tức thời giữa vật và mặt đỡ có vận tốc tương đối bằng $0$ (không trượt), nên lực ma sát nghỉ không sinh công tiêu tán.`,
      },
      {
        id: 'f-mech-4-6',
        name: 'Hệ phương trình Euler cho vật rắn 3D & Tiến động con quay (Gyroscope)',
        latex: String.raw`\begin{aligned} I_1\dot{\omega}_1 - (I_2 - I_3)\omega_2\omega_3 &= \tau_1 \\ I_2\dot{\omega}_2 - (I_3 - I_1)\omega_3\omega_1 &= \tau_2 \\ I_3\dot{\omega}_3 - (I_1 - I_2)\omega_1\omega_2 &= \tau_3 \end{aligned}`,
        corollaries: [
          {
            label: String.raw`Tốc độ góc tiến động đều của con quay đối xứng quay nhanh ($\omega \gg \Omega_p$)`,
            latex: String.raw`\vec{\tau} = \vec{\Omega}_p \times \vec{L} \quad \Rightarrow \quad \Omega_p = \frac{m g d}{I\omega}`,
          },
        ],
        variables: [
          { symbol: String.raw`I_1, I_2, I_3`, meaning: 'Ba mômen quán tính chính của vật rắn theo các trục chính gắn với vật', unit: 'kg·m²' },
          { symbol: String.raw`\Omega_p`, meaning: 'Tốc độ góc tiến động của trục con quay quanh phương thẳng đứng', unit: 'rad/s' },
          { symbol: String.raw`d`, meaning: 'Khoảng cách từ điểm tựa con quay đến khối tâm $G$', unit: 'm' },
        ],
        applicableCondition: String.raw`Phương trình Euler viết trong hệ trục quán tính chính gắn chặt với vật rắn; công thức $\Omega_p = \frac{mgd}{I\omega}$ đúng trong phép xấp xỉ con quay nhanh ($L \approx I\omega \gg I_\perp\Omega_p$, bỏ qua chương động).`,
      },
    ],
    applicableConditions: [
      String.raw`Giả thiết vật rắn tuyệt đối: khoảng cách giữa hai điểm bất kỳ thuộc vật không đổi theo thời gian.`,
      String.raw`Khi quay quanh trục không phải trục đối xứng chính, $\vec{L}$ có thể không song song với $\vec{\omega}$ (cần dùng tensor quán tính $\mathbf{I}$).`,
    ],
    pitfalls: [
      String.raw`Dùng sai định lí Huygens–Steiner giữa hai trục bất kỳ mà KHÔNG trục nào đi qua khối tâm $G$.`,
      String.raw`Quên rằng khi lăn không trượt trên mặt dốc, quả cầu đặc ($I_G = \frac{2}{5}mR^2$) luôn xuống nhanh hơn hình trụ đặc ($\frac{1}{2}mR^2$) và vành tròn ($mR^2$), không phụ thuộc khối lượng hay bán kính.`,
    ],
    examples: [
      {
        id: 'ex-mech-4-1',
        title: 'So sánh gia tốc lăn không trượt của quả cầu đặc và vành tròn',
        problem: String.raw`Thả đồng thời một quả cầu đặc ($I_G = \frac{2}{5}mR^2$) và một vành tròn mảnh ($I_G = mR^2$) lăn không trượt xuống mặt phẳng nghiêng góc $\alpha = 30\degree$ ($g = 10\unit{m/s^2}$). Tính gia tốc khối tâm của từng vật.`,
        solution: String.raw`Áp dụng $a_G = \frac{g\sin\alpha}{1 + I_G/(mR^2)}$ với $g\sin 30\degree = 5\unit{m/s^2}$:
- Quả cầu đặc: $a_{\text{cầu}} = \frac{5}{1 + 2/5} = \frac{25}{7} \approx 3,57\unit{m/s^2}$.
- Vành tròn: $a_{\text{vành}} = \frac{5}{1 + 1} = 2,50\unit{m/s^2}$.`,
        answer: String.raw`$a_{\text{cầu}} \approx 3,57\unit{m/s^2}$, $a_{\text{vành}} = 2,50\unit{m/s^2}$`,
      },
    ],
    relatedTopic: 'Động lực học',
    tags: ['vật rắn', 'khối tâm', 'mômen quán tính', 'huygens-steiner', 'lăn không trượt', 'euler', 'con quay'],
  },

  // =========================================================================
  // NHÓM 5: HẤP DẪN & CƠ HỌC THIÊN THỂ
  // =========================================================================
  {
    id: 'enc-mech-5-hap-dan-thien-the',
    grade: 10,
    domainId: 'classical-mechanics',
    level: 'olympiad',
    chapterId: 'enc-mech-c5',
    chapterTitle: 'Cơ học 5 · Hấp dẫn Newton & Cơ học Thiên thể',
    title: 'Vạn vật hấp dẫn, Thế hấp dẫn, 3 Định luật Kepler, Vis-viva, Vận tốc vũ trụ 1–2–3 & Giới hạn Roche',
    summary: String.raw`Hệ thống toàn bộ công thức của trường hấp dẫn Newton và cơ học quỹ đạo thiên thể: định luật vạn vật hấp dẫn, cường độ & thế trường hấp dẫn, định lí vỏ cầu, 3 định luật Kepler, phương trình vis-viva, 3 vận tốc vũ trụ và giới hạn thủy triều Roche.`,
    keyPoints: [
      String.raw`Định lí vỏ cầu Newton: khối cầu đối xứng cầu hút vật bên ngoài như toàn bộ khối lượng tập trung tại tâm; bên trong vỏ cầu rỗng, cường độ trường hấp dẫn bằng $0$.`,
      String.raw`Phương trình vis-viva liên hệ trực tiếp tốc độ quỹ đạo $v$, khoảng cách tức thời $r$ và bán trục lớn $a$ trên mọi quỹ đạo conic (tròn, elip, parabol, hyperbol).`,
      String.raw`Giới hạn Roche xác định khoảng cách tối thiểu mà vệ tinh có thể tiến gần hành tinh trước khi bị lực thủy triều xé vỡ thành vành đai (như vành đai Sao Thổ).`,
    ],
    formulas: [
      {
        id: 'f-mech-5-1',
        name: 'Định luật vạn vật hấp dẫn Newton, Cường độ & Thế trường hấp dẫn',
        latex: String.raw`\vec{F} = -G\frac{M m}{r^2}\hat{r} \quad ; \quad \vec{g} = -\frac{GM}{r^2}\hat{r} = -\nabla\Phi \quad ; \quad \Phi(r) = -\frac{GM}{r}`,
        corollaries: [
          {
            label: 'Thế năng hấp dẫn & Gia tốc trọng trường theo độ cao $h$',
            latex: String.raw`U(r) = m\Phi(r) = -G\frac{M m}{r} \quad ; \quad g(h) = g_0\left(\frac{R}{R + h}\right)^2`,
          },
          {
            label: 'Định lí Gauss cho trường hấp dẫn (tính $g$ bên trong cầu đồng chất $r < R$)',
            latex: String.raw`\oint_S \vec{g}\cdot\mathrm{d}\vec{S} = -4\pi G M_{\text{trong}} \quad \Rightarrow \quad g_{\text{trong}}(r) = \frac{GM}{R^3}r`,
          },
        ],
        variables: [
          { symbol: String.raw`G`, meaning: 'Hằng số hấp dẫn Newton ($6,67430\\times 10^{-11}$)', unit: 'N·m²/kg²' },
          { symbol: String.raw`\vec{g}`, meaning: 'Cường độ trường hấp dẫn (gia tốc rơi tự do)', unit: 'm/s² (N/kg)' },
          { symbol: String.raw`\Phi`, meaning: 'Thế hấp dẫn (quy ước $\\Phi(\\infty) = 0$)', unit: 'J/kg' },
        ],
        applicableCondition: String.raw`Áp dụng cho hai chất điểm hoặc vật đối xứng cầu trong giới hạn trường yếu ($\frac{GM}{rc^2} \ll 1$) và $v \ll c$.`,
      },
      {
        id: 'f-mech-5-2',
        name: 'Ba định luật Kepler về chuyển động hành tinh & vệ tinh',
        latex: String.raw`r(\theta) = \frac{p}{1 + e\cos\theta} \quad ; \quad \dv{A}{t} = \frac{L}{2m} = \text{const} \quad ; \quad \frac{T^2}{a^3} = \frac{4\pi^2}{G(M + m)}`,
        corollaries: [
          {
            label: String.raw`Khoảng cách cận điểm ($r_{\min}$) và viễn điểm ($r_{\max}$) quỹ đạo elip ($0 \le e < 1$)`,
            latex: String.raw`r_{\min} = a(1 - e) \quad ; \quad r_{\max} = a(1 + e) \quad ; \quad p = a(1 - e^2) = \frac{L^2}{GM m^2}`,
          },
          {
            label: String.raw`Định luật III Kepler khi $m \ll M$ (hành tinh quanh Mặt Trời / vệ tinh quanh Trái Đất)`,
            latex: String.raw`T = 2\pi\sqrt{\frac{a^3}{GM}}`,
          },
        ],
        variables: [
          { symbol: String.raw`a, e, p`, meaning: 'Bán trục lớn, tâm sai và bán tham số tiêu của quỹ đạo conic', unit: 'm ; — ; m' },
          { symbol: String.raw`L`, meaning: 'Mômen động lượng quỹ đạo bảo toàn ($L = m r^2\\dot{\\theta}$)', unit: 'kg·m²/s' },
          { symbol: String.raw`T`, meaning: 'Chu kì quay quỹ đạo', unit: 's' },
        ],
        applicableCondition: String.raw`Bài toán hai vật trong trường lực xuyên tâm tỉ lệ nghịch $1/r^2$, bỏ qua nhiễu loạn từ các thiên thể thứ ba.`,
      },
      {
        id: 'f-mech-5-3',
        name: 'Phương trình quỹ đạo Vis-viva & Năng lượng quỹ đạo',
        latex: String.raw`v^2 = G M\left(\frac{2}{r} - \frac{1}{a}\right) \quad ; \quad E = \frac{1}{2}m v^2 - \frac{GMm}{r} = -\frac{GMm}{2a}`,
        corollaries: [
          {
            label: 'Phân loại quỹ đạo theo năng lượng $E$ và tâm sai $e$',
            latex: String.raw`e = \sqrt{1 + \frac{2 E L^2}{G^2 M^2 m^3}} \quad \begin{cases} E < 0 \ (e < 1): \text{Elip / Tròn} \\ E = 0 \ (e = 1): \text{Parabol} \\ E > 0 \ (e > 1): \text{Hyperbol} \end{cases}`,
          },
        ],
        variables: [
          { symbol: String.raw`v`, meaning: 'Tốc độ quỹ đạo tại vị trí cách tâm hấp dẫn khoảng $r$', unit: 'm/s' },
          { symbol: String.raw`E`, meaning: 'Tổng cơ năng của vệ tinh trên quỹ đạo', unit: 'J' },
        ],
        applicableCondition: String.raw`Áp dụng cho vệ tinh khối lượng $m \ll M$ chuyển động chỉ dưới tác dụng trường hấp dẫn của thiên thể trung tâm khối lượng $M$.`,
      },
      {
        id: 'f-mech-5-4',
        name: 'Vận tốc vũ trụ cấp 1, cấp 2 và cấp 3',
        latex: String.raw`v_{\text{I}} = \sqrt{\frac{GM}{R}} = \sqrt{g_0 R} \quad ; \quad v_{\text{II}} = \sqrt{\frac{2GM}{R}} = \sqrt{2}\,v_{\text{I}}`,
        corollaries: [
          {
            label: 'Vận tốc vũ trụ cấp 3 (thoát khỏi Hệ Mặt Trời phóng từ Trái Đất cùng chiều quỹ đạo)',
            latex: String.raw`v_{\text{III}} = \sqrt{v_{\text{II}}^2 + (\sqrt{2} - 1)^2 v_{\text{TĐ}}^2} \approx 16,7\unit{km/s}`,
            note: String.raw`Với Trái Đất: $v_{\text{I}} \approx 7,9\unit{km/s}$, $v_{\text{II}} \approx 11,2\unit{km/s}$, tốc độ quỹ đạo Trái Đất quanh Mặt Trời $v_{\text{TĐ}} \approx 29,8\unit{km/s}$.`,
          },
        ],
        variables: [
          { symbol: String.raw`v_{\text{I}}`, meaning: 'Tốc độ quỹ đạo tròn sát bề mặt hành tinh', unit: 'm/s' },
          { symbol: String.raw`v_{\text{II}}`, meaning: 'Tốc độ thoát (escape velocity) khỏi trường hấp dẫn hành tinh', unit: 'm/s' },
          { symbol: String.raw`v_{\text{III}}`, meaning: 'Tốc độ thoát khỏi Hệ Mặt Trời phóng từ bề mặt Trái Đất', unit: 'm/s' },
        ],
        applicableCondition: String.raw`Bỏ qua sức cản khí quyển và vận tốc tự quay của hành tinh; quỹ đạo phóng $v_{\text{III}}$ tận dụng cùng chiều chuyển động quỹ đạo Trái Đất.`,
      },
      {
        id: 'f-mech-5-5',
        name: 'Giới hạn thủy triều Roche (Vật rắn & Chất lưu)',
        latex: String.raw`d_{\text{R, rắn}} = R_M\left(2\frac{\rho_M}{\rho_m}\right)^{1/3} \approx 1,26\,R_M\left(\frac{\rho_M}{\rho_m}\right)^{1/3}`,
        corollaries: [
          {
            label: 'Giới hạn Roche cho vệ tinh chất lưu (tính cả biến dạng thủy triều)',
            latex: String.raw`d_{\text{R, lỏng}} \approx 2,44\,R_M\left(\frac{\rho_M}{\rho_m}\right)^{1/3}`,
          },
        ],
        variables: [
          { symbol: String.raw`d_R`, meaning: 'Khoảng cách giới hạn Roche tính từ tâm thiên thể chính', unit: 'm' },
          { symbol: String.raw`R_M, \rho_M`, meaning: 'Bán kính và khối lượng riêng trung bình của hành tinh chính', unit: 'm ; kg/m³' },
          { symbol: String.raw`\rho_m`, meaning: 'Khối lượng riêng trung bình của vệ tinh', unit: 'kg/m³' },
        ],
        applicableCondition: String.raw`Vệ tinh liên kết chủ yếu bởi lực tự hấp dẫn (bỏ qua độ bền liên kết hóa học/cơ học nội tại — đúng cho vệ tinh đủ lớn $R_m \gtrsim 100\unit{km}$).`,
      },
    ],
    applicableConditions: [
      String.raw`Ở gần chân trời sự kiện lỗ đen hoặc khi tính tuế sai điểm cận nhật Sao Thủy cần hiệu chỉnh theo Thuyết tương đối rộng Einstein.`,
    ],
    pitfalls: [
      String.raw`Thế năng hấp dẫn $U = -GMm/r$ có dấu ÂM (càng ra xa càng tăng dần tới $0$), nên trên quỹ đạo tròn động năng bằng nửa độ lớn thế năng: $K = -U/2 = -E$.`,
      String.raw`Vệ tinh hạ xuống quỹ đạo tròn thấp hơn ($r$ giảm) thì tốc độ $v = \sqrt{GM/r}$ lại TĂNG lên (nghịch lí ma sát khí quyển vệ tinh).`,
    ],
    examples: [
      {
        id: 'ex-mech-5-1',
        title: 'Chuyển quỹ đạo Hohmann dùng phương trình Vis-viva',
        problem: String.raw`Một vệ tinh đang bay trên quỹ đạo tròn bán kính $r_1 = R$ quanh hành tinh có $v_{\text{I}} = \sqrt{GM/R} = 8\unit{km/s}$. Vệ tinh bật động cơ tăng tốc tức thời để chuyển sang quỹ đạo elip có điểm viễn tâm $r_2 = 3R$. Tính tốc độ $v_p$ tại điểm cận tâm ngay sau khi bật động cơ.`,
        solution: String.raw`Bán trục lớn quỹ đạo elip chuyển tiếp: $a = \frac{r_1 + r_2}{2} = \frac{R + 3R}{2} = 2R$.
Áp dụng phương trình vis-viva tại điểm cận tâm $r = R$:
$$v_p^2 = GM\left(\frac{2}{R} - \frac{1}{2R}\right) = \frac{3}{2}\frac{GM}{R} = \frac{3}{2}v_{\text{I}}^2 \Rightarrow v_p = \sqrt{1,5}\cdot 8 \approx 9,80\unit{km/s}.$$`,
        answer: String.raw`$v_p \approx 9,80\unit{km/s}$`,
      },
    ],
    relatedTopic: 'Động lực học',
    tags: ['hấp dẫn', 'kepler', 'vis-viva', 'vận tốc vũ trụ', 'giới hạn roche', 'thiên thể'],
  },

  // =========================================================================
  // NHÓM 6: ĐÀN HỒI & CHẤT LƯU
  // =========================================================================
  {
    id: 'enc-mech-6-dan-hoi-chat-luu',
    grade: 10,
    domainId: 'classical-mechanics',
    level: 'modern',
    chapterId: 'enc-mech-c6',
    chapterTitle: 'Cơ học 6 · Cơ học Đàn hồi & Cơ học Chất lưu',
    title: 'Đàn hồi (Hooke, Young, Poisson), Thủy tĩnh, Bernoulli, Poiseuille, Stokes, Navier–Stokes & Mao dẫn',
    summary: String.raw`Toàn cảnh cơ học môi trường liên tục từ phổ thông đến đại học: biến dạng đàn hồi vật rắn (ứng suất, môđun Young/trượt/khối, hệ số Poisson), thủy tĩnh học (Pascal, Archimedes), dòng chảy lí tưởng (Liên tục, Bernoulli), dòng chảy nhớt (Poiseuille, Stokes, Reynolds, Navier–Stokes) và hiện tượng bề mặt (sức căng, Laplace, mao dẫn).`,
    keyPoints: [
      String.raw`Với vật liệu đàn hồi tuyến tính đẳng hướng, mọi hằng số đàn hồi ($E, G, K, \nu$) chỉ phụ thuộc vào 2 hằng số độc lập bất kỳ.`,
      String.raw`Phương trình Navier–Stokes là dạng vi phân của định luật II Newton viết cho một đơn vị thể tích chất lưu nhớt Newton không nén được.`,
      String.raw`Số Reynolds $\mathrm{Re}$ là tiêu chuẩn không thứ nguyên phân biệt chế độ chảy tầng ($\mathrm{Re} \lesssim 2300$ trong ống tròn) và chảy rối.`,
      String.raw`Áp suất phụ Laplace luôn hướng về phía tâm cong của mặt khum chất lỏng, là nguyên nhân trực tiếp gây hiện tượng dâng/hạ mao dẫn trong ống nhỏ.`,
    ],
    formulas: [
      {
        id: 'f-mech-6-1',
        name: 'Ứng suất, Biến dạng, Định luật Hooke, Môđun Young / Trượt / Khối & Hệ số Poisson',
        latex: String.raw`\sigma = \frac{F}{S} = E\varepsilon \quad \left(\varepsilon = \frac{\Delta\ell}{\ell_0}\right) \quad ; \quad \tau = G\gamma \quad ; \quad K = -V\dv{p}{V}`,
        corollaries: [
          {
            label: String.raw`Hệ số Poisson $\nu$ & Liên hệ giữa các môđun đàn hồi ($E, G, K, \nu$)`,
            latex: String.raw`\nu = -\frac{\varepsilon_\perp}{\varepsilon_\parallel} \quad ; \quad E = 2G(1 + \nu) = 3K(1 - 2\nu)`,
          },
          {
            label: 'Mật độ năng lượng thế đàn hồi & Biến dạng nhiệt',
            latex: String.raw`u_{\text{đh}} = \frac{1}{2}\sigma\varepsilon = \frac{1}{2}E\varepsilon^2 \quad ; \quad \Delta\ell = \alpha\ell_0\Delta T`,
          },
        ],
        variables: [
          { symbol: String.raw`\sigma, \tau`, meaning: 'Ứng suất pháp (kéo/nén) và ứng suất tiếp (trượt)', unit: 'Pa (N/m²)' },
          { symbol: String.raw`E, G, K`, meaning: 'Môđun Young, môđun trượt (cắt) và môđun nén khối', unit: 'Pa' },
          { symbol: String.raw`\nu`, meaning: 'Hệ số Poisson (vật liệu đẳng hướng bền: $-1 < \\nu \\le 0,5$)', unit: 'không thứ nguyên' },
        ],
        applicableCondition: String.raw`Vật liệu đồng chất, đẳng hướng, biến dạng nhỏ nằm trong giới hạn đàn hồi tuyến tính (Hooke).`,
      },
      {
        id: 'f-mech-6-2',
        name: 'Thủy tĩnh học: Áp suất thủy tĩnh, Nguyên lí Pascal & Lực đẩy Archimedes',
        latex: String.raw`\dv{p}{z} = -\rho g \Rightarrow p = p_0 + \rho g h \quad ; \quad \frac{F_1}{S_1} = \frac{F_2}{S_2} \quad ; \quad F_A = \rho_{\text{lỏng}} g V_{\text{chìm}}`,
        corollaries: [
          {
            label: 'Công thức khí áp (khí quyển đẳng nhiệt lí tưởng theo độ cao $z$)',
            latex: String.raw`p(z) = p_0 \exp\left(-\frac{M g z}{R T}\right)`,
          },
        ],
        variables: [
          { symbol: String.raw`p, p_0`, meaning: 'Áp suất tại độ sâu $h$ và áp suất trên mặt thoáng', unit: 'Pa' },
          { symbol: String.raw`\rho`, meaning: 'Khối lượng riêng của chất lưu', unit: 'kg/m³' },
          { symbol: String.raw`V_{\text{chìm}}`, meaning: 'Thể tích phần vật chìm trong chất lưu', unit: 'm³' },
        ],
        applicableCondition: String.raw`Chất lưu đứng yên cân bằng ($p = p_0 + \rho gh$ yêu cầu chất lỏng không nén được $\rho = \text{const}$ trong trọng trường đều).`,
      },
      {
        id: 'f-mech-6-3',
        name: 'Phương trình Liên tục & Phương trình Bernoulli (Chất lưu lí tưởng)',
        latex: String.raw`\pdv{\rho}{t} + \nabla\cdot(\rho\vec{v}) = 0 \quad ; \quad p + \frac{1}{2}\rho v^2 + \rho g z = \text{const}`,
        corollaries: [
          {
            label: 'Dòng không nén được ổn định & Công thức Torricelli',
            latex: String.raw`Q_V = S_1 v_1 = S_2 v_2 = \text{const} \quad ; \quad v_{\text{thoát}} = \sqrt{2 g h}`,
          },
          {
            label: 'Đo tốc độ dòng chảy bằng ống Venturi / ống Pitot',
            latex: String.raw`v_1 = S_2\sqrt{\frac{2\Delta p}{\rho(S_1^2 - S_2^2)}} \quad ; \quad v_{\text{Pitot}} = \sqrt{\frac{2(p_{\text{toàn}} - p_{\text{tĩnh}})}{\rho}}`,
          },
        ],
        variables: [
          { symbol: String.raw`Q_V`, meaning: 'Lưu lượng thể tích qua tiết diện ống $S$', unit: 'm³/s' },
          { symbol: String.raw`p`, meaning: 'Áp suất tĩnh trong dòng chảy', unit: 'Pa' },
          { symbol: String.raw`\frac{1}{2}\rho v^2`, meaning: 'Áp suất động của dòng chất lưu', unit: 'Pa' },
        ],
        applicableCondition: String.raw`Bernoulli chuẩn áp dụng dọc theo một đường dòng cho chất lưu lí tưởng: không nén được ($\rho = \text{const}$), không nhớt ($\eta = 0$), chảy ổn định (dừng) và không xoáy.`,
      },
      {
        id: 'f-mech-6-4',
        name: 'Chất lưu nhớt: Poiseuille, Lực cản Stokes & Số Reynolds',
        latex: String.raw`\tau = \eta\pdv{v}{y} \quad ; \quad Q_V = \frac{\pi R^4 \Delta p}{8\eta L} \quad ; \quad F_{\text{Stokes}} = 6\pi\eta R v \quad ; \quad \mathrm{Re} = \frac{\rho v L}{\eta}`,
        corollaries: [
          {
            label: 'Tốc độ giới hạn (terminal velocity) của quả cầu rơi trong chất lỏng nhớt',
            latex: String.raw`v_{\text{gh}} = \frac{2 R^2 g(\rho_{\text{vật}} - \rho_{\text{lỏng}})}{9\eta}`,
          },
        ],
        variables: [
          { symbol: String.raw`\eta`, meaning: 'Hệ số nhớt động lực học (dynamic viscosity)', unit: 'Pa·s' },
          { symbol: String.raw`R, L`, meaning: 'Bán kính ống (hoặc cầu) và chiều dài đặc trưng', unit: 'm' },
          { symbol: String.raw`\mathrm{Re}`, meaning: 'Số Reynolds (tỉ số lực quán tính / lực nhớt)', unit: 'không thứ nguyên' },
        ],
        applicableCondition: String.raw`Poiseuille đúng cho dòng chảy tầng ($\mathrm{Re} < 2300$) chất lưu Newton không nén được trong ống trụ dài; Stokes đúng cho quả cầu cứng trơn chuyển động chậm ($\mathrm{Re} \ll 1$) trong chất lưu vô hạn.`,
      },
      {
        id: 'f-mech-6-5',
        name: 'Phương trình Navier–Stokes (Chất lưu nhớt không nén được)',
        latex: String.raw`\rho\left(\pdv{\vec{v}}{t} + (\vec{v}\cdot\nabla)\vec{v}\right) = -\nabla p + \eta\nabla^2\vec{v} + \vec{f}`,
        corollaries: [
          {
            label: String.raw`Phương trình Euler cho chất lưu không nhớt ($\eta = 0$)`,
            latex: String.raw`\rho\left(\pdv{\vec{v}}{t} + (\vec{v}\cdot\nabla)\vec{v}\right) = -\nabla p + \vec{f}`,
          },
        ],
        variables: [
          { symbol: String.raw`\vec{v}(\vec{r}, t)`, meaning: 'Trường vận tốc dòng chảy (thỏa $\\nabla\\cdot\\vec{v} = 0$)', unit: 'm/s' },
          { symbol: String.raw`\vec{f}`, meaning: 'Mật độ lực khối (như trọng lực $\\rho\\vec{g}$)', unit: 'N/m³' },
        ],
        applicableCondition: String.raw`Áp dụng cho chất lưu Newton đẳng hướng, không nén được ($\rho = \text{const}$), độ nhớt $\eta = \text{const}$ ở thang vĩ mô liên tục (số Knudsen $\mathrm{Kn} \ll 1$).`,
      },
      {
        id: 'f-mech-6-6',
        name: 'Sức căng bề mặt, Công thức Laplace & Độ dâng mao dẫn Jurin',
        latex: String.raw`F_c = \sigma\ell \quad ; \quad \Delta p = \sigma\left(\frac{1}{R_1} + \frac{1}{R_2}\right) \quad ; \quad h = \frac{2\sigma\cos\theta}{\rho g r}`,
        corollaries: [
          {
            label: 'Áp suất phụ bên trong giọt chất lỏng (1 mặt thoáng) & bong bóng xà phòng (2 mặt thoáng)',
            latex: String.raw`\Delta p_{\text{giọt}} = \frac{2\sigma}{R} \quad ; \quad \Delta p_{\text{bong bóng}} = \frac{4\sigma}{R} \quad ; \quad W_{\text{mặt}} = \sigma\,\Delta S`,
          },
        ],
        variables: [
          { symbol: String.raw`\sigma`, meaning: 'Hệ số căng bề mặt chất lỏng (nước ở $20\\degree\\text{C}$: $\\approx 0,073$)', unit: 'N/m (J/m²)' },
          { symbol: String.raw`R_1, R_2`, meaning: 'Hai bán kính cong chính của mặt khum chất lỏng', unit: 'm' },
          { symbol: String.raw`\theta, r`, meaning: 'Góc tiếp xúc dính ướt và bán kính trong ống mao dẫn', unit: 'rad (°) ; m' },
        ],
        applicableCondition: String.raw`Công thức Jurin đúng khi bán kính ống mao dẫn nhỏ hơn nhiều chiều dài mao dẫn $r \ll \sqrt{\sigma/(\rho g)}$ để mặt khum gần đúng là chỏm cầu.`,
      },
    ],
    applicableConditions: [
      String.raw`Giả thiết môi trường liên tục (continuum hypothesis): kích thước đặc trưng lớn hơn rất nhiều quãng đường tự do trung bình của phân tử.`,
    ],
    pitfalls: [
      String.raw`Quên nhân đôi hệ số sức căng đối với màng/bong bóng xà phòng vì màng xà phòng có HAI mặt thoáng ($\Delta p = 4\sigma/R$, lực căng $F = 2\sigma\ell$).`,
      String.raw`Áp dụng phương trình Bernoulli cho dòng chảy có ma sát nhớt lớn (ống nhỏ dài) thay vì phương trình Poiseuille.`,
    ],
    examples: [
      {
        id: 'ex-mech-6-1',
        title: 'Độ dâng mao dẫn của nước trong ống thủy tinh mảnh',
        problem: String.raw`Nhúng thẳng đứng một ống thủy tinh mao dẫn bán kính trong $r = 0,5\unit{mm}$ vào nước nguyên chất (dính ướt hoàn toàn $\theta = 0\degree$, $\sigma = 0,073\unit{N/m}$, $\rho = 1000\unit{kg/m^3}$, $g = 9,8\unit{m/s^2}$). Tính độ cao $h$ cột nước dâng lên trong ống.`,
        solution: String.raw`Áp dụng công thức Jurin:
$$h = \frac{2\sigma\cos 0\degree}{\rho g r} = \frac{2 \cdot 0,073 \cdot 1}{1000 \cdot 9,8 \cdot 0,5\times 10^{-3}} \approx 0,0298\unit{m} \approx 2,98\unit{cm}.$$`,
        answer: String.raw`$h \approx 2,98\unit{cm}$`,
      },
    ],
    relatedTopic: 'Động lực học',
    tags: ['đàn hồi', 'young', 'poisson', 'bernoulli', 'poiseuille', 'stokes', 'reynolds', 'navier-stokes', 'laplace', 'mao dẫn'],
  },

  // =========================================================================
  // NHÓM 7: CƠ HỌC GIẢI TÍCH
  // =========================================================================
  {
    id: 'enc-mech-7-co-hoc-giai-tich',
    grade: 10,
    domainId: 'classical-mechanics',
    level: 'modern',
    chapterId: 'enc-mech-c7',
    chapterTitle: 'Cơ học 7 · Cơ học Giải tích (Lagrange – Hamilton – Virial – HJ)',
    title: 'Cơ học Giải tích: Lagrange, Hamilton, Ngoặc Poisson, Định lí Noether, Virial & Hamilton–Jacobi',
    summary: String.raw`Trình bày hoàn chỉnh cấu trúc toán–vật lí đỉnh cao của Cơ học cổ điển: nguyên lí tác dụng tối thiểu Hamilton, hệ phương trình Euler–Lagrange, biến đổi Legendre sang hệ chính tắc Hamilton, đại số ngoặc Poisson, định lí Noether về đối xứng–bảo toàn, định lí Virial và phương trình Hamilton–Jacobi kết nối trực tiếp tới Cơ học lượng tử.`,
    keyPoints: [
      String.raw`Cơ học Lagrange loại bỏ hoàn toàn các lực liên kết lí tưởng nhờ sử dụng tọa độ suy rộng độc lập $q_1,\dots,q_s$.`,
      String.raw`Biến đổi Legendre chuyển động lực học từ không gian cấu hình $(q, \dot{q})$ sang không gian pha $(q, p)$, mở ra cấu trúc hình học symplectic và định lí Liouville.`,
      String.raw`Ngoặc Poisson $\{A, B\}$ mang cấu trúc đại số Lie tương ứng trực tiếp với giao hoán tử lượng tử $\frac{1}{i\hbar}[\hat{A}, \hat{B}]$ theo quy tắc lượng tử hóa chính tắc Dirac.`,
      String.raw`Phương trình Hamilton–Jacobi biểu diễn quỹ đạo hạt như các tia trực giao với mặt đẳng tác dụng $S = \text{const}$, là giới hạn bước sóng ngắn ($\hbar \to 0$) của phương trình Schrödinger.`,
    ],
    formulas: [
      {
        id: 'f-mech-7-1',
        name: 'Nguyên lí tác dụng tối thiểu, Hàm Lagrange & Phương trình Euler–Lagrange',
        latex: String.raw`S = \int_{t_1}^{t_2}\mathcal{L}(q_i, \dot{q}_i, t)\,\mathrm{d}t, \quad \delta S = 0 \iff \dv{}{t}\left(\pdv{\mathcal{L}}{\dot{q}_i}\right) - \pdv{\mathcal{L}}{q_i} = 0`,
        corollaries: [
          {
            label: String.raw`Hàm Lagrange cơ học & Dạng tổng quát khi có lực không thế $Q_i^{\text{nc}}$ hoặc liên kết $\sum a_{\alpha i}\mathrm{d}q_i = 0$`,
            latex: String.raw`\mathcal{L} = T - V \quad ; \quad \dv{}{t}\left(\pdv{\mathcal{L}}{\dot{q}_i}\right) - \pdv{\mathcal{L}}{q_i} = Q_i^{\text{nc}} + \sum_\alpha \lambda_\alpha a_{\alpha i}`,
          },
          {
            label: String.raw`Hàm Lagrange của hạt mang điện $q$ trong trường điện từ $(\varphi, \vec{A})$`,
            latex: String.raw`\mathcal{L} = \frac{1}{2}m v^2 - q\varphi + q\vec{v}\cdot\vec{A}`,
          },
        ],
        variables: [
          { symbol: String.raw`\mathcal{L}, S`, meaning: 'Hàm Lagrange và phiếm hàm tác dụng (action)', unit: 'J ; J·s' },
          { symbol: String.raw`q_i, \dot{q}_i`, meaning: 'Tọa độ suy rộng và vận tốc suy rộng bậc $i$', unit: 'tùy hệ tọa độ' },
          { symbol: String.raw`\lambda_\alpha`, meaning: 'Nhân tử Lagrange (cho phép tìm phản lực liên kết)', unit: 'tùy liên kết' },
        ],
        applicableCondition: String.raw`Dạng vế phải bằng $0$ áp dụng cho hệ có liên kết holonom lí tưởng và lực có thế (hoặc thế suy rộng phụ thuộc vận tốc như lực Lorentz).`,
      },
      {
        id: 'f-mech-7-2',
        name: 'Biến đổi Legendre, Hàm Hamilton & Hệ phương trình chính tắc Hamilton',
        latex: String.raw`p_i = \pdv{\mathcal{L}}{\dot{q}_i} \quad ; \quad \mathcal{H}(q, p, t) = \sum_i p_i\dot{q}_i - \mathcal{L} \quad ; \quad \dot{q}_i = \pdv{\mathcal{H}}{p_i}, \quad \dot{p}_i = -\pdv{\mathcal{H}}{q_i}`,
        corollaries: [
          {
            label: 'Biến thiên hàm Hamilton & Điều kiện bảo toàn năng lượng',
            latex: String.raw`\dv{\mathcal{H}}{t} = \pdv{\mathcal{H}}{t} = -\pdv{\mathcal{L}}{t}`,
            note: String.raw`Nếu $\mathcal{L}$ không chứa $t$ tường minh và liên kết dừng thì $\mathcal{H} = T + V = E = \text{const}$.`,
          },
        ],
        variables: [
          { symbol: String.raw`p_i`, meaning: 'Động lượng suy rộng liên hợp chính tắc với $q_i$', unit: 'tùy $q_i$' },
          { symbol: String.raw`\mathcal{H}`, meaning: 'Hàm Hamilton trong không gian pha $(q, p)$', unit: 'J' },
        ],
        applicableCondition: String.raw`Biến đổi Legendre khả nghịch khi ma trận Hessian $\det\left(\frac{\partial^2\mathcal{L}}{\partial\dot{q}_i\partial\dot{q}_j}\right) \neq 0$ (hệ không suy biến).`,
      },
      {
        id: 'f-mech-7-3',
        name: 'Ngoặc Poisson & Phương trình tiến hóa đại lượng động lực',
        latex: String.raw`\{f, g\} = \sum_i\left(\pdv{f}{q_i}\pdv{g}{p_i} - \pdv{f}{p_i}\pdv{g}{q_i}\right) \quad ; \quad \dv{f}{t} = \{f, \mathcal{H}\} + \pdv{f}{t}`,
        corollaries: [
          {
            label: 'Ngoặc Poisson cơ bản & Cầu nối lượng tử hóa Dirac',
            latex: String.raw`\{q_i, q_j\} = 0, \quad \{p_i, p_j\} = 0, \quad \{q_i, p_j\} = \delta_{ij} \quad ; \quad \{f, g\} \longrightarrow \frac{1}{i\hbar}[\hat{f}, \hat{g}]`,
          },
          {
            label: 'Đồng nhất thức Jacobi (cấu trúc đại số Lie)',
            latex: String.raw`\{f, \{g, h\}\} + \{g, \{h, f\}\} + \{h, \{f, g\}\} = 0`,
          },
        ],
        variables: [
          { symbol: String.raw`f, g`, meaning: 'Hai hàm trơn bất kỳ trên không gian pha $(q, p, t)$', unit: 'tùy đại lượng' },
          { symbol: String.raw`\delta_{ij}`, meaning: 'Ký hiệu Kronecker ($1$ nếu $i = j$, $0$ nếu $i \\neq j$)', unit: 'không thứ nguyên' },
        ],
        applicableCondition: String.raw`Ngoặc Poisson bất biến dưới mọi phép biến đổi chính tắc (canonical transformations); đại lượng $f(q,p)$ không chứa $t$ tường minh là tích phân chuyển động khi và chỉ khi $\{f, \mathcal{H}\} = 0$.`,
      },
      {
        id: 'f-mech-7-4',
        name: 'Định lí Noether (Đối xứng liên tục & Định luật bảo toàn)',
        latex: String.raw`\delta\mathcal{L} = \dv{F}{t} \implies Q = \sum_i \pdv{\mathcal{L}}{\dot{q}_i}\delta q_i - F = \text{const}`,
        corollaries: [
          {
            label: 'Ba đối xứng không–thời gian cơ bản và đại lượng bảo toàn tương ứng',
            latex: String.raw`\begin{aligned} \text{Tịnh tiến thời gian } (t \to t + \epsilon) &\iff \text{Bảo toàn Năng lượng } \mathcal{H} \\ \text{Tịnh tiến không gian } (\vec{r} \to \vec{r} + \vec{\epsilon}) &\iff \text{Bảo toàn Động lượng } \vec{P} \\ \text{Quay không gian } (\delta\vec{r} = \delta\vec{\theta}\times\vec{r}) &\iff \text{Bảo toàn Mômen động lượng } \vec{L} \end{aligned}`,
          },
        ],
        variables: [
          { symbol: String.raw`\delta q_i`, meaning: 'Biến phân vi phân của phép biến đổi đối xứng liên tục', unit: 'đơn vị $q_i$' },
          { symbol: String.raw`Q`, meaning: 'Điện tích Noether (đại lượng bảo toàn theo thời gian)', unit: 'tùy đối xứng' },
        ],
        applicableCondition: String.raw`Phép biến đổi đối xứng là liên tục, khả vi (nhóm Lie 1 tham số) làm phiếm hàm tác dụng $S$ bất biến (tức $\mathcal{L}$ chỉ thay đổi tối đa một đạo hàm toàn phần $\dv{F}{t}$).`,
      },
      {
        id: 'f-mech-7-5',
        name: 'Định lí Virial (Trung bình thời gian Động năng & Thế năng)',
        latex: String.raw`2\langle T \rangle = \left\langle \sum_i \vec{r}_i \cdot \nabla_i V \right\rangle = -\left\langle \sum_i \vec{r}_i \cdot \vec{F}_i \right\rangle`,
        corollaries: [
          {
            label: String.raw`Hệ thế năng đồng bậc $V(\lambda\vec{r}) = \lambda^n V(\vec{r})$ (Dao động điều hòa & Hấp dẫn/Coulomb)`,
            latex: String.raw`2\langle T \rangle = n\langle V \rangle \quad \Rightarrow \quad \begin{cases} n = 2 \ (\text{lò xo}): & \langle T \rangle = \langle V \rangle \\ n = -1 \ (\text{hấp dẫn / Coulomb}): & 2\langle T \rangle = -\langle V \rangle \end{cases}`,
          },
        ],
        variables: [
          { symbol: String.raw`\langle T \rangle, \langle V \rangle`, meaning: 'Giá trị trung bình theo thời gian dài của động năng và thế năng', unit: 'J' },
          { symbol: String.raw`n`, meaning: 'Bậc đồng nhất của hàm thế năng $V \\propto r^n$', unit: 'không thứ nguyên' },
        ],
        applicableCondition: String.raw`Áp dụng cho hệ chuyển động hữu hạn (bị giam trong vùng không gian và động lượng hữu hạn sao cho $G = \sum \vec{p}_i\cdot\vec{r}_i$ bị chặn theo thời gian).`,
      },
      {
        id: 'f-mech-7-6',
        name: 'Phương trình Hamilton–Jacobi',
        latex: String.raw`\mathcal{H}\left(q_1,\dots,q_n,\pdv{S}{q_1},\dots,\pdv{S}{q_n}, t\right) + \pdv{S}{t} = 0 \quad \left(p_i = \pdv{S}{q_i}\right)`,
        corollaries: [
          {
            label: String.raw`Dạng tách biến cho hệ bảo toàn ($\mathcal{H}$ không phụ thuộc $t$ tường minh)`,
            latex: String.raw`S(q, \alpha, t) = W(q, \alpha) - E t \quad ; \quad \mathcal{H}\left(q, \pdv{W}{q}\right) = E`,
            note: String.raw`Hàm đặc trưng Hamilton $W(q)$ liên hệ trực tiếp pha sóng lượng tử $\psi \sim e^{iS/\hbar}$ trong phép xấp xỉ bán cổ điển WKB.`,
          },
        ],
        variables: [
          { symbol: String.raw`S(q, \alpha, t)`, meaning: 'Hàm chính Hamilton (tác dụng như hàm của tọa độ và thời gian)', unit: 'J·s' },
          { symbol: String.raw`W(q, \alpha)`, meaning: 'Hàm đặc trưng Hamilton (rút gọn theo năng lượng $E$)', unit: 'J·s' },
        ],
        applicableCondition: String.raw`Phương trình đạo hàm riêng phi tuyến bậc nhất đúng cho mọi hệ Hamilton chính tắc; giải tích thuận tiện nhất khi tọa độ có thể tách biến (hệ khả tích Liouville).`,
      },
    ],
    applicableConditions: [
      String.raw`Cơ học giải tích hoàn toàn tương đương Cơ học Newton đối với hệ cổ điển, nhưng mạnh vượt trội khi xử lý hệ nhiều bậc tự do, hệ có liên kết cong phức tạp và mở rộng sang Lý thuyết trường cổ điển/lượng tử.`,
    ],
    pitfalls: [
      String.raw`Khi viết hàm Hamilton $\mathcal{H}(q, p, t)$, phải khử hoàn toàn mọi vận tốc $\dot{q}_i$ theo $(q_i, p_i)$ trước khi lấy đạo hàm riêng.`,
      String.raw`Hàm Hamilton $\mathcal{H}$ CHỈ bằng tổng cơ năng $T + V$ khi các phương trình liên kết không phụ thuộc tường minh vào thời gian (liên kết dừng) và thế năng chỉ phụ thuộc tọa độ.`,
    ],
    examples: [
      {
        id: 'ex-mech-7-1',
        title: 'Ứng dụng Định lí Virial ước tính khối lượng cụm thiên hà',
        problem: String.raw`Một cụm sao hình cầu bền vững có tổng thế năng hấp dẫn trung bình $\langle V \rangle = -4,0\times 10^{44}\unit{J}$. Dùng định lí Virial cho trường hấp dẫn ($n = -1$), tính tổng động năng trung bình $\langle T \rangle$ và tổng cơ năng $E$ của cụm sao.`,
        solution: String.raw`Với thế hấp dẫn $V \propto r^{-1}$ ($n = -1$), định lí Virial cho:
$$2\langle T \rangle = -\langle V \rangle \Rightarrow \langle T \rangle = -\frac{\langle V \rangle}{2} = -\frac{-4,0\times 10^{44}}{2} = 2,0\times 10^{44}\unit{J}.$$
Tổng cơ năng của cụm sao:
$$E = \langle T \rangle + \langle V \rangle = 2,0\times 10^{44} - 4,0\times 10^{44} = -2,0\times 10^{44}\unit{J} < 0.$$`,
        answer: String.raw`$\langle T \rangle = 2,0\times 10^{44}\unit{J}$, $E = -2,0\times 10^{44}\unit{J}$`,
      },
    ],
    relatedTopic: 'Động lực học',
    tags: ['lagrange', 'hamilton', 'ngoặc poisson', 'noether', 'virial', 'hamilton-jacobi', 'cơ học giải tích'],
  },
];
