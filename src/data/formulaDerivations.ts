import type { Lesson, PhysicsDomainId } from '../types';

export interface DerivationStep {
  title: string;
  explanation: string;
  latex: string;
}

export interface FormulaDerivation {
  id: string;
  domainId: PhysicsDomainId;
  keywords: string[];
  title: string;
  startingLaw: string;
  approximations: string;
  steps: DerivationStep[];
  conclusionLatex: string;
}

/**
 * Kho trình dẫn xuất công thức từng bước (Step-by-step Derivation)
 * phủ đủ 12 đại chuyên ngành Vật lí — toàn bộ LaTeX dùng String.raw chuẩn KaTeX.
 */
export const FORMULA_DERIVATIONS: FormulaDerivation[] = [
  {
    id: 'deriv-kinematics-independent',
    domainId: 'classical-mechanics',
    keywords: ['động học', 'biến đổi đều', 'rơi tự do', 'ném'],
    title: 'Hệ thức độc lập thời gian & Quỹ đạo ném xiên',
    startingLaw: String.raw`Định nghĩa vận tốc $v = \dv{x}{t}$ và gia tốc không đổi $a = \dv{v}{t} = \text{const}$.`,
    approximations: String.raw`Chuyển động thẳng biến đổi đều ($a = \text{const}$), bỏ qua sức cản không khí và $v \ll c$.`,
    steps: [
      {
        title: 'Bước 1: Lấy tích phân vận tốc theo thời gian',
        explanation: String.raw`Từ $\dv{v}{t} = a = \text{const}$, tích phân từ $t = 0$ (ứng với $v_0$) đến thời điểm $t$:`,
        latex: String.raw`v(t) = v_0 + a t \;\Longrightarrow\; t = \frac{v - v_0}{a}`,
      },
      {
        title: 'Bước 2: Lấy tích phân li độ và khử biến thời gian t',
        explanation: String.raw`Thay $v(t)$ vào $\mathrm{d}x = v\,\mathrm{d}t$ rồi thay $t = \frac{v - v_0}{a}$:`,
        latex: String.raw`\Delta x = v_0 t + \frac{1}{2} a t^2 = \frac{v_0(v - v_0)}{a} + \frac{(v - v_0)^2}{2a} = \frac{v^2 - v_0^2}{2a}`,
      },
      {
        title: 'Bước 3: Áp dụng cho bài toán ném xiên',
        explanation: String.raw`Chiếu lên 2 trục $Ox$ ($a_x = 0$) và $Oy$ ($a_y = -g$) rồi khử $t = \frac{x}{v_0\cos\alpha}$:`,
        latex: String.raw`y(x) = x\tan\alpha - \frac{g}{2 v_0^2\cos^2\alpha}\,x^2 \;\Longrightarrow\; L = \frac{v_0^2\sin 2\alpha}{g}`,
      },
    ],
    conclusionLatex: String.raw`v^2 - v_0^2 = 2 a\,\Delta x \quad ; \quad L_{\max} = \frac{v_0^2}{g} \; (\text{khi } \alpha = 45\degree)`,
  },
  {
    id: 'deriv-pendulum-period',
    domainId: 'oscillations-waves',
    keywords: ['dao động', 'con lắc', 'điều hòa'],
    title: 'Chu kì dao động điều hòa của Con lắc đơn',
    startingLaw: String.raw`Định luật II Newton cho chuyển động quay quanh điểm treo: $I\ddot{\alpha} = \tau = -m g \ell \sin\alpha$.`,
    approximations: String.raw`Góc lệch nhỏ ($\alpha_0 \le 10\degree \Rightarrow \sin\alpha \approx \alpha$), dây nhẹ không dãn, bỏ qua ma sát và lực cản không khí.`,
    steps: [
      {
        title: 'Bước 1: Thiết lập phương trình động lực học chính xác',
        explanation: String.raw`Với chất điểm khối lượng $m$ treo cuối dây dài $\ell$, mômen quán tính $I = m\ell^2$:`,
        latex: String.raw`m\ell^2\frac{\mathrm{d}^2\alpha}{\mathrm{d}t^2} = -m g \ell \sin\alpha \;\Longrightarrow\; \ddot{\alpha} + \frac{g}{\ell}\sin\alpha = 0`,
      },
      {
        title: 'Bước 2: Áp dụng xấp xỉ góc nhỏ',
        explanation: String.raw`Khai triển Taylor $\sin\alpha = \alpha - \frac{\alpha^3}{6} + \dots \approx \alpha$ khi $|\alpha| \ll 1\unit{rad}$:`,
        latex: String.raw`\ddot{\alpha} + \omega^2\alpha = 0, \qquad \omega = \sqrt{\frac{g}{\ell}}`,
      },
      {
        title: 'Bước 3: Tìm nghiệm điều hòa và chu kì T',
        explanation: String.raw`Nghiệm tổng quát $\alpha(t) = \alpha_0\cos(\omega t + \varphi)$ tuần hoàn với chu kì $T = \frac{2\pi}{\omega}$:`,
        latex: String.raw`T = 2\pi\sqrt{\frac{\ell}{g}}`,
      },
    ],
    conclusionLatex: String.raw`T = 2\pi\sqrt{\frac{\ell}{g}} \quad \left(\text{hiệu chỉnh góc lớn: } T \approx T_0\left(1 + \frac{\alpha_0^2}{16}\right)\right)`,
  },
  {
    id: 'deriv-carnot-efficiency',
    domainId: 'thermodynamics-statmech',
    keywords: ['nhiệt', 'khí lí tưởng', 'carnot', 'entropy', 'đoạn nhiệt'],
    title: 'Hiệu suất cực đại của Chu trình Carnot thuận nghịch',
    startingLaw: String.raw`Nguyên lí I Nhiệt động lực học ($\mathrm{d}U = \delta Q + \delta A$) và phương trình trạng thái khí lí tưởng $pV = nRT$.`,
    approximations: String.raw`Tác nhân là khí lí tưởng thực hiện 2 quá trình đẳng nhiệt ($T_1, T_2$) và 2 quá trình đoạn nhiệt thuận nghịch (chuẩn tĩnh, không ma sát).`,
    steps: [
      {
        title: 'Bước 1: Tính nhiệt lượng trao đổi trong 2 quá trình đẳng nhiệt',
        explanation: String.raw`Trong đẳng nhiệt ($\Delta U = 0$), nhiệt nhận từ nguồn nóng ($T_1$) và tỏa cho nguồn lạnh ($T_2$) là:`,
        latex: String.raw`Q_1 = n R T_1 \ln\frac{V_2}{V_1} \quad ; \quad |Q_2| = n R T_2 \ln\frac{V_3}{V_4}`,
      },
      {
        title: 'Bước 2: Liên hệ thể tích qua 2 quá trình đoạn nhiệt Poisson',
        explanation: String.raw`Từ $T V^{\gamma - 1} = \text{const}$ trên nhánh $2\to 3$ và $4\to 1$:`,
        latex: String.raw`T_1 V_2^{\gamma-1} = T_2 V_3^{\gamma-1}, \quad T_1 V_1^{\gamma-1} = T_2 V_4^{\gamma-1} \;\Longrightarrow\; \frac{V_2}{V_1} = \frac{V_3}{V_4}`,
      },
      {
        title: 'Bước 3: Rút gọn tỉ số nhiệt lượng và suy ra hiệu suất',
        explanation: String.raw`Chia $|Q_2|$ cho $Q_1$ thấy $\ln(V_2/V_1)$ triệt tiêu hoàn toàn:`,
        latex: String.raw`\frac{|Q_2|}{Q_1} = \frac{T_2}{T_1} \;\Longrightarrow\; \eta_{\text{Carnot}} = 1 - \frac{|Q_2|}{Q_1} = 1 - \frac{T_2}{T_1}`,
      },
    ],
    conclusionLatex: String.raw`\eta_{\max} = \eta_{\text{Carnot}} = 1 - \frac{T_2}{T_1} < 1 \quad (T_1, T_2 \text{ tính theo Kelvin})`,
  },
  {
    id: 'deriv-rlc-impedance',
    domainId: 'electromagnetism',
    keywords: ['điện', 'xoay chiều', 'rlc', 'từ trường', 'maxwell', 'cảm ứng'],
    title: 'Tổng trở mạch RLC nối tiếp & Điều kiện cộng hưởng điện',
    startingLaw: String.raw`Định luật Kirchhoff về điện áp $u(t) = u_R(t) + u_L(t) + u_C(t)$ kết hợp định luật Faraday ($u_L = L\dv{i}{t}$) và tụ điện ($q = C u_C$).`,
    approximations: String.raw`Mạch tuyến tính nối tiếp $R, L, C$ lí tưởng (cuộn cảm thuần, tụ không rò) ở chế độ xác lập điều hòa tần số góc $\omega$.`,
    steps: [
      {
        title: 'Bước 1: Viết biểu thức điện áp từng phần tử theo dòng i(t)',
        explanation: String.raw`Giả sử $i(t) = I_0\cos(\omega t)$, lấy đạo hàm và nguyên hàm ta được độ lệch pha $\pm\frac{\pi}{2}$:`,
        latex: String.raw`u_R = I_0 R\cos(\omega t), \quad u_L = I_0 (\omega L)\cos\left(\omega t + \frac{\pi}{2}\right), \quad u_C = I_0\frac{1}{\omega C}\cos\left(\omega t - \frac{\pi}{2}\right)`,
      },
      {
        title: 'Bước 2: Tổng hợp vectơ Fresnel (hoặc số phức)',
        explanation: String.raw`Vì $\vec{U}_L$ và $\vec{U}_C$ ngược pha nhau và vuông góc với $\vec{U}_R$, áp dụng định lí Pythagoras:`,
        latex: String.raw`U_0 = \sqrt{U_{0R}^2 + (U_{0L} - U_{0C})^2} = I_0\sqrt{R^2 + (Z_L - Z_C)^2}`,
      },
      {
        title: 'Bước 3: Tìm độ lệch pha và điều kiện cộng hưởng',
        explanation: String.raw`Tổng trở $Z = U_0/I_0$ đạt cực tiểu bằng $R$ khi $Z_L = Z_C \iff \omega L = \frac{1}{\omega C}$:`,
        latex: String.raw`\tan\varphi = \frac{Z_L - Z_C}{R} \quad ; \quad \omega_0 = \frac{1}{\sqrt{LC}} \Rightarrow f_0 = \frac{1}{2\pi\sqrt{LC}}`,
      },
    ],
    conclusionLatex: String.raw`Z = \sqrt{R^2 + \left(\omega L - \frac{1}{\omega C}\right)^2} \quad ; \quad I_{\max} = \frac{U}{R} \text{ khi } \omega^2 L C = 1`,
  },
  {
    id: 'deriv-young-fringe',
    domainId: 'optics-photonics',
    keywords: ['quang', 'young', 'giao thoa', 'thấu kính', 'nhiễu xạ'],
    title: 'Khoảng vân giao thoa khe Young i = λD/a',
    startingLaw: String.raw`Nguyên lí chồng chất sóng kết hợp và điều kiện cực đại giao thoa $d_2 - d_1 = k\lambda$.`,
    approximations: String.raw`Khoảng cách hai khe và tọa độ vân nhỏ hơn rất nhiều khoảng cách đến màn ($a \ll D$ và $|x| \ll D$).`,
    steps: [
      {
        title: 'Bước 1: Tính hiệu bình phương đường đi từ hai khe S₁, S₂',
        explanation: String.raw`Xét điểm $M$ trên màn cách vân trung tâm đoạn $x$, theo định lí Pythagoras:`,
        latex: String.raw`d_2^2 - d_1^2 = \left[D^2 + \left(x + \frac{a}{2}\right)^2\right] - \left[D^2 + \left(x - \frac{a}{2}\right)^2\right] = 2 a x`,
      },
      {
        title: 'Bước 2: Áp dụng xấp xỉ trường xa (a, |x| ≪ D)',
        explanation: String.raw`Do $d_1 \approx d_2 \approx D$, ta có $d_1 + d_2 \approx 2D$:`,
        latex: String.raw`\Delta d = d_2 - d_1 = \frac{2 a x}{d_1 + d_2} \approx \frac{a x}{D}`,
      },
      {
        title: 'Bước 3: Xác định vị trí vân sáng và khoảng vân i',
        explanation: String.raw`Đặt $\Delta d = k\lambda$ ($k \in \mathbb{Z}$) cho vị trí vân sáng bậc $k$:`,
        latex: String.raw`x_k = k\frac{\lambda D}{a} \;\Longrightarrow\; i = x_{k+1} - x_k = \frac{\lambda D}{a}`,
      },
    ],
    conclusionLatex: String.raw`i = \frac{\lambda D}{a} \quad ; \quad x_{\text{sáng}} = k i, \quad x_{\text{tối}} = \left(k + \frac{1}{2}\right)i`,
  },
  {
    id: 'deriv-relativity-energy',
    domainId: 'relativity',
    keywords: ['tương đối', 'lorentz', 'einstein', 'schwarzschild'],
    title: 'Hệ thức Năng lượng – Động lượng tương đối tính E² = (pc)² + (m₀c²)²',
    startingLaw: String.raw`4-vectơ động lượng trong không–thời gian Minkowski $p^\mu = m_0 u^\mu = (\gamma m_0 c, \gamma m_0 \vec{v})$ và chuẩn bất biến $u_\mu u^\mu = c^2$.`,
    approximations: String.raw`Đúng chính xác trong không–thời gian phẳng Minkowski (bỏ qua độ cong hấp dẫn mạnh).`,
    steps: [
      {
        title: 'Bước 1: Bình phương hệ số Lorentz γ',
        explanation: String.raw`Từ định nghĩa $\gamma = (1 - v^2/c^2)^{-1/2}$, biến đổi đại số:`,
        latex: String.raw`\gamma^2\left(1 - \frac{v^2}{c^2}\right) = 1 \;\Longrightarrow\; \gamma^2 - \gamma^2\frac{v^2}{c^2} = 1`,
      },
      {
        title: 'Bước 2: Nhân hai vế với (m₀c²)²',
        explanation: String.raw`Nhận diện năng lượng toàn phần $E = \gamma m_0 c^2$ và động lượng $p = \gamma m_0 v$:`,
        latex: String.raw`(\gamma m_0 c^2)^2 - (\gamma m_0 v c)^2 = (m_0 c^2)^2 \;\Longrightarrow\; E^2 - (p c)^2 = (m_0 c^2)^2`,
      },
      {
        title: 'Bước 3: Kiểm tra giới hạn phi tương đối tính (v ≪ c)',
        explanation: String.raw`Khai triển nhị thức $\gamma \approx 1 + \frac{1}{2}\frac{v^2}{c^2}$ khôi phục đúng động năng Newton:`,
        latex: String.raw`K = (\gamma - 1)m_0 c^2 \approx \frac{1}{2} m_0 v^2`,
      },
    ],
    conclusionLatex: String.raw`E^2 = (p c)^2 + (m_0 c^2)^2 \quad ; \quad E_{\text{photon}} = p c \; (m_0 = 0)`,
  },
  {
    id: 'deriv-quantum-well',
    domainId: 'quantum-mechanics',
    keywords: ['lượng tử', 'schrödinger', 'de broglie', 'heisenberg', 'giếng'],
    title: 'Lượng tử hóa năng lượng hạt trong Giếng thế 1D vô hạn',
    startingLaw: String.raw`Phương trình Schrödinger dừng $-\frac{\hbar^2}{2m}\frac{\mathrm{d}^2\psi}{\mathrm{d}x^2} + V(x)\psi = E\psi$.`,
    approximations: String.raw`Hạt phi tương đối tính chuyển động tự do ($V=0$) trong đoạn $0 < x < L$ với thành thế cứng vô hạn ($V=\infty$ tại biên).`,
    steps: [
      {
        title: 'Bước 1: Giải phương trình vi phân bên trong giếng (V = 0)',
        explanation: String.raw`Đặt $k = \frac{\sqrt{2mE}}{\hbar}$, nghiệm tổng quát có dạng sóng dừng:`,
        latex: String.raw`\frac{\mathrm{d}^2\psi}{\mathrm{d}x^2} + k^2\psi = 0 \;\Longrightarrow\; \psi(x) = A\sin(k x) + B\cos(k x)`,
      },
      {
        title: 'Bước 2: Áp dụng điều kiện biên liên tục ψ(0) = ψ(L) = 0',
        explanation: String.raw`Từ $\psi(0) = 0 \Rightarrow B = 0$; để có nghiệm không tầm thường ($A \ne 0$) tại $x = L$:`,
        latex: String.raw`\sin(k L) = 0 \;\Longrightarrow\; k_n = \frac{n\pi}{L} \quad (n = 1, 2, 3, \dots)`,
      },
      {
        title: 'Bước 3: Chuẩn hóa hàm sóng và tính mức năng lượng E_n',
        explanation: String.raw`Từ điều kiện $\int_0^L |\psi_n(x)|^2\mathrm{d}x = 1 \Rightarrow A = \sqrt{\frac{2}{L}}$ và thay $k_n$ vào $E = \frac{\hbar^2 k^2}{2m}$:`,
        latex: String.raw`E_n = \frac{n^2 \pi^2 \hbar^2}{2 m L^2} = \frac{n^2 h^2}{8 m L^2}, \qquad \psi_n(x) = \sqrt{\frac{2}{L}}\sin\left(\frac{n\pi x}{L}\right)`,
      },
    ],
    conclusionLatex: String.raw`E_n = \frac{n^2 h^2}{8 m L^2} \quad (n = 1, 2, 3, \dots \text{ — tồn tại năng lượng điểm không } E_1 > 0)`,
  },
  {
    id: 'deriv-bohr-rydberg',
    domainId: 'atomic-molecular',
    keywords: ['bohr', 'rydberg', 'nguyên tử', 'quang phổ', 'moseley'],
    title: 'Bán kính quỹ đạo Bohr & Năng lượng dừng nguyên tử Hiđrô',
    startingLaw: String.raw`Lực hướng tâm Coulomb $\frac{k_e Z e^2}{r^2} = \frac{m_e v^2}{r}$ kết hợp tiên đề lượng tử hóa mômen động lượng $m_e v r = n\hbar$.`,
    approximations: String.raw`Chuyển động tròn bán cổ điển, phi tương đối tính ($Z\alpha \ll 1$), coi hạt nhân đứng yên ($M \gg m_e$).`,
    steps: [
      {
        title: 'Bước 1: Tìm bán kính quỹ đạo lượng tử hóa r_n',
        explanation: String.raw`Từ $v = \frac{n\hbar}{m_e r}$ thay vào phương trình lực hướng tâm Coulomb ($k_e = \frac{1}{4\pi\varepsilon_0}$):`,
        latex: String.raw`\frac{k_e Z e^2}{r^2} = \frac{m_e}{r}\left(\frac{n\hbar}{m_e r}\right)^2 \;\Longrightarrow\; r_n = \frac{n^2\hbar^2}{k_e Z m_e e^2} = \frac{n^2}{Z} a_0`,
      },
      {
        title: 'Bước 2: Tính tổng cơ năng toàn phần E_n',
        explanation: String.raw`Theo định lí Virial cho thế $1/r$, động năng $K = \frac{1}{2}m_e v^2 = \frac{k_e Z e^2}{2 r_n}$, thế năng $U = -\frac{k_e Z e^2}{r_n}$:`,
        latex: String.raw`E_n = K + U = -\frac{k_e Z e^2}{2 r_n} = -\frac{m_e k_e^2 e^4}{2\hbar^2}\frac{Z^2}{n^2} = -13,6\frac{Z^2}{n^2}\unit{eV}`,
      },
    ],
    conclusionLatex: String.raw`r_n = \frac{n^2}{Z} a_0 \quad ; \quad \frac{1}{\lambda} = \frac{E_n - E_m}{hc} = R_\infty Z^2\left(\frac{1}{m^2} - \frac{1}{n^2}\right)`,
  },
  {
    id: 'deriv-bragg-diffraction',
    domainId: 'condensed-matter',
    keywords: ['chất rắn', 'bragg', 'bán dẫn', 'siêu dẫn', 'fermi'],
    title: 'Định luật nhiễu xạ tia X Bragg 2d sinθ = nλ',
    startingLaw: String.raw`Điều kiện giao thoa tăng cường giữa các sóng tán xạ đàn hồi từ hai mặt phẳng mạng tinh thể song song kế tiếp cách nhau $d$.`,
    approximations: String.raw`Chùm tia X đơn sắc song song, tán xạ đàn hồi (bảo toàn bước sóng $\lambda$), tinh thể tuần hoàn lí tưởng.`,
    steps: [
      {
        title: 'Bước 1: Xác định hiệu đường đi hình học giữa hai tia',
        explanation: String.raw`Tia phản xạ từ mặt phẳng thứ hai đi sâu hơn mặt phẳng thứ nhất hai đoạn đối xứng mỗi đoạn dài $d\sin\theta$ ($\theta$ là góc trượt):`,
        latex: String.raw`\Delta L = d\sin\theta + d\sin\theta = 2 d\sin\theta`,
      },
      {
        title: 'Bước 2: Áp dụng điều kiện giao thoa cực đại',
        explanation: String.raw`Để hai tia ló cùng pha tăng cường tạo đỉnh nhiễu xạ sắc nét, hiệu đường đi bằng số nguyên lần bước sóng:`,
        latex: String.raw`2 d\sin\theta = n\lambda \quad (n = 1, 2, 3, \dots)`,
      },
    ],
    conclusionLatex: String.raw`2 d_{hkl}\sin\theta = n\lambda \quad \text{(yêu cầu } \lambda \le 2 d_{hkl}\text{)}`,
  },
  {
    id: 'deriv-radioactive-decay',
    domainId: 'nuclear-particle',
    keywords: ['hạt nhân', 'phóng xạ', 'bán rã', 'mô hình chuẩn'],
    title: 'Định luật Phóng xạ hàm mũ N(t) = N₀·2^(−t/T)',
    startingLaw: String.raw`Tính chất ngẫu nhiên không nhớ của phân rã hạt nhân: tốc độ phân rã tỉ lệ thuận với số hạt nhân hiện có $-\dv{N}{t} = \lambda N$.`,
    approximations: String.raw`Số lượng hạt nhân ban đầu rất lớn ($N_0 \gg 1$) để áp dụng mô tả thống kê liên tục.`,
    steps: [
      {
        title: 'Bước 1: Tách biến và lấy tích phân phương trình vi phân',
        explanation: String.raw`Tích phân từ trạng thái ban đầu $(0, N_0)$ đến $(t, N)$:`,
        latex: String.raw`\int_{N_0}^{N}\frac{\mathrm{d}N'}{N'} = -\lambda\int_0^t \mathrm{d}t' \;\Longrightarrow\; \ln\frac{N}{N_0} = -\lambda t \;\Longrightarrow\; N(t) = N_0 e^{-\lambda t}`,
      },
      {
        title: 'Bước 2: Liên hệ hằng số phóng xạ λ với chu kì bán rã T',
        explanation: String.raw`Tại $t = T$, số hạt còn lại đúng bằng một nửa ($N(T) = N_0/2$):`,
        latex: String.raw`e^{-\lambda T} = \frac{1}{2} \;\Longrightarrow\; \lambda = \frac{\ln 2}{T} \;\Longrightarrow\; N(t) = N_0 \cdot 2^{-t/T}`,
      },
    ],
    conclusionLatex: String.raw`N(t) = N_0 e^{-\lambda t} = N_0 \cdot 2^{-t/T} \quad ; \quad H(t) = \lambda N(t)`,
  },
  {
    id: 'deriv-friedmann-newtonian',
    domainId: 'astrophysics-cosmology',
    keywords: ['thiên văn', 'vũ trụ', 'friedmann', 'hubble', 'lỗ đen'],
    title: 'Dẫn xuất Phương trình Friedmann thứ nhất (Tiếp cận Newton–Vũ trụ học)',
    startingLaw: String.raw`Bảo toàn cơ năng cho một thiên hà thử khối lượng $m$ nằm trên mặt cầu giãn nở bán kính $R(t) = a(t) r_0$ chứa khối lượng $M = \frac{4}{3}\pi R^3\rho$.`,
    approximations: String.raw`Vũ trụ đồng nhất và đẳng hướng (Nguyên lí Vũ trụ học), áp suất vật chất không đáng kể ($p \approx 0$).`,
    steps: [
      {
        title: 'Bước 1: Viết phương trình bảo toàn cơ năng trên mặt cầu vũ trụ',
        explanation: String.raw`Theo định lí vỏ cầu Newton/Birkhoff, chỉ khối lượng bên trong bán kính $R$ hút thiên hà thử:`,
        latex: String.raw`\frac{1}{2} m \dot{R}^2 - \frac{G M m}{R} = E_{\text{const}} \quad \text{với } M = \frac{4}{3}\pi R^3\rho`,
      },
      {
        title: 'Bước 2: Chia hai vế cho ½ m R² và thay R(t) = a(t)r₀',
        explanation: String.raw`Đồng nhất hằng số năng lượng với tham số độ cong không gian $k = -\frac{2 E_{\text{const}}}{m c^2 r_0^2}$:`,
        latex: String.raw`\left(\frac{\dot{a}}{a}\right)^2 = \frac{8\pi G}{3}\rho - \frac{k c^2}{a^2}`,
      },
    ],
    conclusionLatex: String.raw`H^2 = \left(\frac{\dot{a}}{a}\right)^2 = \frac{8\pi G}{3}\rho - \frac{k c^2}{a^2} + \frac{\Lambda c^2}{3} \quad ; \quad \rho_c = \frac{3 H^2}{8\pi G}`,
  },
  {
    id: 'deriv-error-propagation',
    domainId: 'experimental-physics',
    keywords: ['thực nghiệm', 'sai số', 'truyền sai số', 'thứ nguyên', 'hồi quy'],
    title: 'Công thức Truyền sai số Tổng quát & Quy tắc Tích/Lũy thừa',
    startingLaw: String.raw`Khai triển Taylor bậc nhất của hàm đo gián tiếp $f(x_1,\dots,x_n)$ quanh giá trị trung bình $\bar{x}_i$.`,
    approximations: String.raw`Sai số tương đối nhỏ để $f$ gần tuyến tính trong vùng $[\bar{x}_i \pm \sigma_{x_i}]$; các phép đo $x_i$ độc lập thống kê.`,
    steps: [
      {
        title: 'Bước 1: Vi phân toàn phần sai lệch Δf',
        explanation: String.raw`Bỏ qua các số hạng bậc cao $O(\Delta x_i^2)$:`,
        latex: String.raw`\Delta f \approx \sum_{i=1}^n \pdv{f}{x_i}\,\Delta x_i`,
      },
      {
        title: 'Bước 2: Lấy kì vọng bình phương (phương sai σ_f²)',
        explanation: String.raw`Khi các biến độc lập, mọi số hạng chéo $\langle\Delta x_i \Delta x_j\rangle = 0$ ($i \ne j$):`,
        latex: String.raw`\sigma_f^2 = \langle(\Delta f)^2\rangle = \sum_{i=1}^n \left(\pdv{f}{x_i}\right)^2 \sigma_{x_i}^2`,
      },
      {
        title: 'Bước 3: Áp dụng cho hàm lũy thừa f = c·X^a·Y^b',
        explanation: String.raw`Lấy logarit tự nhiên $\ln|f| = \ln|c| + a\ln|X| + b\ln|Y|$ rồi lấy vi phân:`,
        latex: String.raw`\frac{\sigma_f}{|f|} = \sqrt{\left(a\frac{\sigma_X}{X}\right)^2 + \left(b\frac{\sigma_Y}{Y}\right)^2} \;\le\; |a|\frac{\Delta X}{|X|} + |b|\frac{\Delta Y}{|Y|}`,
      },
    ],
    conclusionLatex: String.raw`\sigma_f = \sqrt{\sum_{i=1}^n \left(\pdv{f}{x_i}\sigma_{x_i}\right)^2}`,
  },
];

/**
 * Trả về các chứng minh từng bước phù hợp nhất cho một bài học cụ thể.
 */
export function getDerivationsForLesson(lesson: Lesson): FormulaDerivation[] {
  const domainMatches = FORMULA_DERIVATIONS.filter((d) => d.domainId === lesson.domainId);
  if (domainMatches.length > 0) return domainMatches;
  const hay = `${lesson.title} ${lesson.chapterTitle} ${lesson.tags.join(' ')}`.toLowerCase();
  const kwMatches = FORMULA_DERIVATIONS.filter((d) =>
    d.keywords.some((kw) => hay.includes(kw)),
  );
  return kwMatches.slice(0, 2);
}
