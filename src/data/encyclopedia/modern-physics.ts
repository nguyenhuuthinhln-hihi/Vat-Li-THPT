import type { Lesson } from '../../types';

/**
 * Từ điển Công thức Vật lí Hiện đại Toàn diện (THPT GDPT 2018 → IPhO → Đại học & Sau đại học)
 * Toàn bộ công thức LaTeX dùng String.raw và được kiểm duyệt nghiêm ngặt bởi scripts/audit-katex.mjs.
 * Gồm 4 đại nhóm đầy đủ:
 *  1. Thuyết tương đối Hẹp (Lorentz, Giãn thời gian, Co chiều dài, Cộng vận tốc, Doppler dọc/ngang, ds², 4-vectơ x^μ/u^μ/p^μ, E = γm₀c², E² = (pc)² + (m₀c²)², K)
 *  2. Thuyết tương đối Rộng (Nguyên lí tương đương, Trắc địa, Christoffel, Riemann & Ricci, PT trường Einstein, Schwarzschild, Dịch chuyển đỏ hấp dẫn, Thấu kính hấp dẫn, Trễ Shapiro, Tứ cực sóng hấp dẫn)
 *  3. Cơ học Lượng tử (Planck, Quang điện, Compton, de Broglie, Heisenberg tổng quát, Schrödinger & dòng xác suất, Giếng 1D vô hạn/hữu hạn, Dao động tử a/a†, WKB, L²/L_z, Spin & Pauli, Nguyên tử Hiđrô, Zeeman/Stark, Nhiễu loạn bậc 1–2, Biến phân, Quy tắc vàng Fermi, Born, Klein–Gordon & Dirac, Ma trận mật độ, Bất đẳng thức Bell CHSH)
 *  4. Vật lí Hạt nhân & Hạt cơ bản (R = R₀A^{1/3}, Độ hụt khối, Bethe–Weizsäcker, Phóng xạ α/β⁻/β⁺/γ, Chu kì bán rã, Độ phóng xạ, Định tuổi C-14, Phản ứng hạt nhân Q & bảo toàn, Tán xạ Rutherford, Phân hạch & Nhiệt hạch, Gell-Mann–Nishijima & bảo toàn B, L, Q, I₃, S)
 */
export const MODERN_PHYSICS_ENCYCLOPEDIA_LESSONS: Lesson[] = [
  // =========================================================================
  // NHÓM 1: THUYẾT TƯƠNG ĐỐI HẸP
  // =========================================================================
  {
    id: 'enc-mp-1-tuong-doi-hep',
    grade: 12,
    domainId: 'relativity',
    level: 'modern',
    chapterId: 'enc-mp-c1',
    chapterTitle: 'Vật lí Hiện đại 1 · Thuyết tương đối Hẹp & Không–Thời gian Minkowski',
    title: 'Thuyết tương đối Hẹp: Biến đổi Lorentz, Doppler dọc–ngang, 4-Vectơ & Năng lượng–Động lượng Einstein',
    summary: String.raw`Hệ thống đầy đủ Thuyết tương đối Hẹp (Albert Einstein 1905) trong không–thời gian phẳng Minkowski: hệ số Lorentz $\gamma$, biến đổi Lorentz, giãn nở thời gian, co ngắn độ dài, cộng vận tốc tương đối tính, hiệu ứng Doppler dọc và ngang, khoảng bất biến $\mathrm{d}s^2$, 4-vectơ ($x^\mu, u^\mu, p^\mu$) và động lực học tương đối tính.`,
    keyPoints: [
      String.raw`Hai tiên đề Einstein (1905): mọi định luật vật lí có dạng như nhau trong mọi hệ quy chiếu quán tính; tốc độ ánh sáng trong chân không $c = 299\,792\,458\unit{m/s}$ là bất biến tuyệt đối.`,
      String.raw`Khoảng cách không–thời gian Minkowski $\mathrm{d}s^2 = c^2\mathrm{d}t^2 - \mathrm{d}x^2 - \mathrm{d}y^2 - \mathrm{d}z^2$ bất biến dưới mọi phép biến đổi Lorentz, phân chia các biến cố thành miền giống thời gian (nhân quả), giống ánh sáng và giống không gian.`,
      String.raw`Hiệu ứng Doppler ngang ($\theta = 90\degree$) không tồn tại trong vật lí cổ điển mà là bằng chứng trực tiếp cho sự giãn nở thời gian tương đối tính.`,
      String.raw`Hệ thức bất biến $E^2 = (pc)^2 + (m_0 c^2)^2$ chính là chuẩn bình phương của 4-vectơ động lượng $p_\mu p^\mu = m_0^2 c^2$, đúng cho cả hạt có khối lượng nghỉ lẫn photon ($m_0 = 0$).`,
    ],
    formulas: [
      {
        id: 'f-mp-1-1',
        name: 'Hệ số Lorentz γ, Biến đổi Lorentz, Giãn nở thời gian & Co ngắn độ dài',
        latex: String.raw`\gamma = \frac{1}{\sqrt{1 - \beta^2}} \ \left(\beta = \frac{v}{c}\right) \quad ; \quad x' = \gamma(x - v t), \quad t' = \gamma\left(t - \frac{v x}{c^2}\right), \quad y' = y, \quad z' = z`,
        corollaries: [
          {
            label: String.raw`Giãn nở thời gian, Co ngắn độ dài & Tính tương đối của sự đồng thời`,
            latex: String.raw`\Delta t = \gamma\,\Delta t_0 \quad ; \quad L = \frac{L_0}{\gamma} \quad ; \quad \Delta t'_{\text{cùng } t} = -\gamma\frac{v\,\Delta x}{c^2}`,
          },
          {
            label: String.raw`Công thức cộng vận tốc tương đối tính (song song và vuông góc phương $\vec{v}$)`,
            latex: String.raw`u_x = \frac{u_x' + v}{1 + \frac{u_x' v}{c^2}} \quad ; \quad u_y = \frac{u_y'}{\gamma\left(1 + \frac{u_x' v}{c^2}\right)}`,
          },
        ],
        variables: [
          { symbol: String.raw`\gamma, \beta`, meaning: String.raw`Hệ số Lorentz ($\gamma \ge 1$) và tỉ số tốc độ ($\beta = v/c < 1$)`, unit: 'không thứ nguyên' },
          { symbol: String.raw`\Delta t_0, L_0`, meaning: 'Thời gian riêng (đo bởi 1 đồng hồ gắn vật) và chiều dài riêng (trong hệ vật đứng yên)', unit: 's ; m' },
        ],
        applicableCondition: String.raw`Áp dụng giữa hai hệ quy chiếu quán tính $S$ và $S'$ chuyển động tịnh tiến đều với vận tốc $\vec{v}$ dọc trục $Ox$ trong không–thời gian phẳng (bỏ qua hấp dẫn mạnh).`,
      },
      {
        id: 'f-mp-1-2',
        name: 'Hiệu ứng Doppler tương đối tính (Dọc, Góc bất kì & Ngang)',
        latex: String.raw`f = \frac{f_0}{\gamma(1 - \beta\cos\theta)} = f_0\frac{\sqrt{1 - \beta^2}}{1 - \beta\cos\theta}`,
        corollaries: [
          {
            label: String.raw`Doppler dọc (tiến lại gần $\theta = 0$ / ra xa $\theta = \pi$) & Doppler ngang ($\theta = 90\degree$)`,
            latex: String.raw`f_{\text{lại gần}} = f_0\sqrt{\frac{1 + \beta}{1 - \beta}}, \quad f_{\text{ra xa}} = f_0\sqrt{\frac{1 - \beta}{1 + \beta}} \quad ; \quad f_{\text{ngang}} = \frac{f_0}{\gamma} = f_0\sqrt{1 - \beta^2}`,
          },
        ],
        variables: [
          { symbol: String.raw`f_0, f`, meaning: 'Tần số riêng nguồn phát và tần số thu được bởi người quan sát', unit: 'Hz' },
          { symbol: String.raw`\theta`, meaning: 'Góc giữa vectơ vận tốc nguồn và phương truyền ánh sáng đo trong hệ người quan sát', unit: 'rad (°)' },
        ],
        applicableCondition: String.raw`Áp dụng cho sóng điện từ (ánh sáng) truyền trong chân không; không phụ thuộc môi trường trung gian.`,
      },
      {
        id: 'f-mp-1-3',
        name: 'Khoảng không–thời gian bất biến ds² & Các 4-Vectơ Minkowski (x^μ, u^μ, p^μ)',
        latex: String.raw`\mathrm{d}s^2 = c^2\mathrm{d}t^2 - \mathrm{d}x^2 - \mathrm{d}y^2 - \mathrm{d}z^2 = \eta_{\mu\nu}\,\mathrm{d}x^\mu\mathrm{d}x^\nu = c^2\mathrm{d}\tau^2`,
        corollaries: [
          {
            label: String.raw`4-Tọa độ $x^\mu$, 4-Vận tốc $u^\mu$ & 4-Động lượng $p^\mu$ (quy ước dấu metric $(+,-,-,-)$)`,
            latex: String.raw`x^\mu = (c t, \vec{r}) \quad ; \quad u^\mu = \dv{x^\mu}{\tau} = (\gamma c, \gamma\vec{v}), \quad u_\mu u^\mu = c^2 \quad ; \quad p^\mu = m_0 u^\mu = \left(\frac{E}{c}, \vec{p}\right), \quad p_\mu p^\mu = m_0^2 c^2`,
          },
        ],
        variables: [
          { symbol: String.raw`\mathrm{d}s, \mathrm{d}\tau`, meaning: 'Khoảng không–thời gian bất biến và vi phân thời gian riêng', unit: 'm ; s' },
          { symbol: String.raw`\eta_{\mu\nu}`, meaning: String.raw`Tensor metric Minkowski phẳng $\text{diag}(+1,-1,-1,-1)$`, unit: 'không thứ nguyên' },
        ],
        applicableCondition: String.raw`Không–thời gian phẳng Minkowski (không có độ cong hấp dẫn); tổng trên chỉ số lặp tuân theo quy ước tổng Einstein ($\mu,\nu \in \{0,1,2,3\}$).`,
      },
      {
        id: 'f-mp-1-4',
        name: 'Động lượng, Năng lượng toàn phần, Hệ thức Einstein & Động năng tương đối tính',
        latex: String.raw`\vec{p} = \gamma m_0\vec{v} \quad ; \quad E_0 = m_0 c^2 \quad ; \quad E = \gamma m_0 c^2 \quad ; \quad E^2 = (p c)^2 + (m_0 c^2)^2`,
        corollaries: [
          {
            label: String.raw`Động năng tương đối tính $K$ & Trường hợp hạt không khối lượng nghỉ (photon $m_0 = 0$)`,
            latex: String.raw`K = E - E_0 = (\gamma - 1)m_0 c^2 \xrightarrow{v \ll c} \frac{1}{2}m_0 v^2 \quad ; \quad m_0 = 0 \implies E = p c`,
          },
          {
            label: String.raw`Liên hệ trực tiếp tốc độ hạt với $p$ và $E$`,
            latex: String.raw`\frac{\vec{v}}{c} = \frac{\vec{p} c}{E}`,
          },
        ],
        variables: [
          { symbol: String.raw`m_0`, meaning: 'Khối lượng nghỉ bất biến (rest mass) của hạt', unit: 'kg (hoặc MeV/c²)' },
          { symbol: String.raw`E_0, E, K`, meaning: 'Năng lượng nghỉ, năng lượng toàn phần và động năng tương đối tính', unit: 'J hoặc MeV' },
          { symbol: String.raw`\vec{p}`, meaning: 'Vectơ động lượng tương đối tính', unit: 'kg·m/s (hoặc MeV/c)' },
        ],
        applicableCondition: String.raw`Chính xác cho mọi hạt tự do ở mọi tốc độ $0 \le v < c$ (và $v = c$ với $m_0 = 0$).`,
      },
    ],
    applicableConditions: [
      String.raw`Thuyết tương đối hẹp là giới hạn địa phương (không–thời gian phẳng tiếp xúc) của Thuyết tương đối rộng khi bỏ qua trường hấp dẫn.`,
    ],
    pitfalls: [
      String.raw`Tuyệt đối không dùng $E = m_0 c^2$ cho hạt đang chuyển động hay cho photon; hệ thức đầy đủ luôn là $E^2 = (pc)^2 + (m_0 c^2)^2$.`,
      String.raw`Trong va chạm hạt năng lượng cao, khối lượng nghỉ của hệ KHÔNG phải tổng đại số các $m_{0i}$ mà là khối lượng bất biến $M_{\text{inv}} c^2 = \sqrt{(\sum E_i)^2 - (\sum \vec{p}_i c)^2}$.`,
    ],
    examples: [
      {
        id: 'ex-mp-1-1',
        title: 'Động lượng và tốc độ của electron có động năng 0,511 MeV',
        problem: String.raw`Một electron có năng lượng nghỉ $E_0 = m_0 c^2 = 0,511\unit{MeV}$ được gia tốc đạt động năng $K = 0,511\unit{MeV}$. Tính hệ số Lorentz $\gamma$, tốc độ $v$ (theo $c$) và động lượng $p$ (theo $\text{MeV}/c$).`,
        solution: String.raw`Năng lượng toàn phần: $E = E_0 + K = 2 E_0 = 1,022\unit{MeV} \Rightarrow \gamma = \frac{E}{E_0} = 2$.
1) Tốc độ: $\frac{v}{c} = \sqrt{1 - \frac{1}{\gamma^2}} = \sqrt{1 - \frac{1}{4}} = \frac{\sqrt{3}}{2} \approx 0,866 \Rightarrow v \approx 0,866c$.
2) Động lượng: $p c = \sqrt{E^2 - E_0^2} = \sqrt{3}\,E_0 \approx 0,885\unit{MeV} \Rightarrow p \approx 0,885\unit{MeV}/c$.`,
        answer: String.raw`$\gamma = 2$, $v \approx 0,866c$, $p \approx 0,885\unit{MeV}/c$`,
      },
    ],
    relatedTopic: 'Vật lí hạt nhân',
    tags: ['thuyết tương đối hẹp', 'lorentz', '4-vectơ', 'minkowski', 'doppler tương đối', 'einstein'],
  },

  // =========================================================================
  // NHÓM 2: THUYẾT TƯƠNG ĐỐI RỘNG
  // =========================================================================
  {
    id: 'enc-mp-2-tuong-doi-rong',
    grade: 12,
    domainId: 'relativity',
    level: 'modern',
    chapterId: 'enc-mp-c2',
    chapterTitle: 'Vật lí Hiện đại 2 · Thuyết tương đối Rộng & Hình học Hấp dẫn',
    title: 'Thuyết tương đối Rộng: Đường trắc địa, Riemann–Ricci, PT trường Einstein, Schwarzschild, Thấu kính hấp dẫn, Shapiro & Sóng hấp dẫn',
    summary: String.raw`Hệ thống toàn bộ bộ khung toán–vật lí của Thuyết tương đối Rộng (Einstein 1915): nguyên lí tương đương, phương trình đường trắc địa, kí hiệu Christoffel, tensor độ cong Riemann & Ricci, phương trình trường Einstein, nghiệm Schwarzschild, dịch chuyển đỏ hấp dẫn, thấu kính hấp dẫn, độ trễ Shapiro và công thức tứ cực bức xạ sóng hấp dẫn.`,
    keyPoints: [
      String.raw`Nguyên lí tương đương Einstein: một hệ quy chiếu rơi tự do trong trường hấp dẫn địa phương hoàn toàn không thể phân biệt với hệ quy chiếu quán tính không có hấp dẫn.`,
      String.raw`Vật chất và năng lượng ($T_{\mu\nu}$) làm cong không–thời gian ($G_{\mu\nu}$), ngược lại độ cong của không–thời gian quy định quỹ đạo chuyển động tự do của vật chất và ánh sáng dọc theo đường trắc địa.`,
      String.raw`Nghiệm Schwarzschild tiên đoán chân trời sự kiện lỗ đen tại $R_s = 2GM/c^2$, dịch chuyển đỏ hấp dẫn, độ lệch tia sáng gấp đôi giá trị Newton và độ trễ radar Shapiro.`,
      String.raw`Hệ khối lượng chuyển động có mômen tứ cực biến thiên theo thời gian (như cặp lỗ đen/sao neutron quay quanh nhau) phát ra sóng hấp dẫn mang năng lượng theo công thức tứ cực Einstein.`,
    ],
    formulas: [
      {
        id: 'f-mp-2-1',
        name: 'Nguyên lí tương đương, Phương trình đường trắc địa & Kí hiệu Christoffel',
        latex: String.raw`\frac{\mathrm{d}^2 x^\mu}{\mathrm{d}\tau^2} + \Gamma^\mu_{\alpha\beta}\dv{x^\alpha}{\tau}\dv{x^\beta}{\tau} = 0 \quad ; \quad \Gamma^\lambda_{\mu\nu} = \frac{1}{2}g^{\lambda\sigma}\left(\partial_\mu g_{\nu\sigma} + \partial_\nu g_{\mu\sigma} - \partial_\sigma g_{\mu\nu}\right)`,
        corollaries: [
          {
            label: String.raw`Nguyên lí tương đương yếu & Đường trắc địa ánh sáng (tham số affine $\lambda$, $\mathrm{d}s^2 = 0$)`,
            latex: String.raw`m_{\text{quán tính}} = m_{\text{hấp dẫn}} \quad ; \quad \frac{\mathrm{d}^2 x^\mu}{\mathrm{d}\lambda^2} + \Gamma^\mu_{\alpha\beta}\dv{x^\alpha}{\lambda}\dv{x^\beta}{\lambda} = 0, \quad g_{\mu\nu}\dv{x^\mu}{\lambda}\dv{x^\nu}{\lambda} = 0`,
          },
        ],
        variables: [
          { symbol: String.raw`g_{\mu\nu}`, meaning: 'Tensor metric mô tả hình học không–thời gian cong', unit: 'không thứ nguyên' },
          { symbol: String.raw`\Gamma^\lambda_{\mu\nu}`, meaning: 'Kí hiệu Christoffel (liên thông Levi-Civita không xoắn)', unit: 'm⁻¹' },
        ],
        applicableCondition: String.raw`Áp dụng cho hạt thử chuyển động rơi tự do thuần túy trong trường hấp dẫn (bỏ qua lực phi hấp dẫn và phản tác dụng hấp dẫn của chính hạt thử).`,
      },
      {
        id: 'f-mp-2-2',
        name: 'Tensor độ cong Riemann, Tensor Ricci & Phương trình trường Einstein',
        latex: String.raw`G_{\mu\nu} + \Lambda g_{\mu\nu} = \frac{8\pi G}{c^4} T_{\mu\nu} \quad \left(G_{\mu\nu} = R_{\mu\nu} - \frac{1}{2}R g_{\mu\nu}\right)`,
        corollaries: [
          {
            label: String.raw`Tensor độ cong Riemann $R^\rho_{\ \sigma\mu\nu}$, Tensor Ricci $R_{\mu\nu}$ & Vô hướng Ricci $R$`,
            latex: String.raw`R^\rho_{\ \sigma\mu\nu} = \partial_\mu\Gamma^\rho_{\nu\sigma} - \partial_\nu\Gamma^\rho_{\mu\sigma} + \Gamma^\rho_{\mu\lambda}\Gamma^\lambda_{\nu\sigma} - \Gamma^\rho_{\nu\lambda}\Gamma^\lambda_{\mu\sigma} \quad ; \quad R_{\mu\nu} = R^\lambda_{\ \mu\lambda\nu}, \quad R = g^{\mu\nu}R_{\mu\nu}`,
          },
        ],
        variables: [
          { symbol: String.raw`G_{\mu\nu}, \Lambda`, meaning: 'Tensor Einstein và hằng số vũ trụ học (liên hệ năng lượng tối)', unit: 'm⁻² ; m⁻²' },
          { symbol: String.raw`T_{\mu\nu}`, meaning: 'Tensor năng lượng – xung lượng của vật chất và bức xạ', unit: 'J/m³ (Pa)' },
        ],
        applicableCondition: String.raw`Lý thuyết hấp dẫn cổ điển chính xác từ thang phòng thí nghiệm tới quy mô vũ trụ; dự kiến cần lý thuyết Hấp dẫn lượng tử tại thang Planck ($\ell_P \approx 1,6\times 10^{-35}\unit{m}$).`,
      },
      {
        id: 'f-mp-2-3',
        name: 'Metric Schwarzschild, Bán kính chân trời sự kiện & Dịch chuyển đỏ hấp dẫn',
        latex: String.raw`\mathrm{d}s^2 = -\left(1 - \frac{R_s}{r}\right)c^2\mathrm{d}t^2 + \left(1 - \frac{R_s}{r}\right)^{-1}\mathrm{d}r^2 + r^2(\mathrm{d}\theta^2 + \sin^2\theta\,\mathrm{d}\varphi^2) \quad ; \quad R_s = \frac{2 G M}{c^2}`,
        corollaries: [
          {
            label: String.raw`Giãn nở thời gian hấp dẫn & Dịch chuyển đỏ hấp dẫn (tần số tại $r$ gửi ra vô cực)`,
            latex: String.raw`\mathrm{d}\tau = \mathrm{d}t\sqrt{1 - \frac{R_s}{r}} \quad ; \quad \frac{\nu_\infty}{\nu_r} = \sqrt{1 - \frac{2GM}{r c^2}} \xrightarrow{\text{trường yếu}} \frac{\Delta\nu}{\nu} \approx -\frac{g h}{c^2}`,
          },
        ],
        variables: [
          { symbol: String.raw`R_s`, meaning: 'Bán kính chân trời sự kiện Schwarzschild (Mặt Trời: $R_s \\approx 2,95\\unit{km}$)', unit: 'm' },
          { symbol: String.raw`\nu_r, \nu_\infty`, meaning: 'Tần số ánh sáng phát ở bán kính $r$ và thu được tại xa vô cực', unit: 'Hz' },
        ],
        applicableCondition: String.raw`Nghiệm chân không ($T_{\mu\nu} = 0$) bên ngoài một khối cầu tĩnh, đối xứng cầu, không quay và không tích điện (lỗ đen quay dùng metric Kerr).`,
      },
      {
        id: 'f-mp-2-4',
        name: 'Thấu kính hấp dẫn, Độ trễ Shapiro & Công thức Tứ cực Bức xạ Sóng hấp dẫn',
        latex: String.raw`\Delta\theta = \frac{4 G M}{c^2 b} \quad ; \quad \Delta t_{\text{Shapiro}} \approx \frac{4 G M}{c^3}\ln\left(\frac{4 r_1 r_2}{b^2}\right) \quad ; \quad \mathcal{P}_{\text{GW}} = \frac{G}{5 c^5}\left\langle \dddot{Q}_{ij}\dddot{Q}^{ij} \right\rangle`,
        corollaries: [
          {
            label: String.raw`Bán kính góc vòng Einstein (Thấu kính hấp dẫn) & Công suất sóng hấp dẫn hệ sao đôi quỹ đạo tròn`,
            latex: String.raw`\theta_E = \sqrt{\frac{4 G M}{c^2}\frac{D_{LS}}{D_L D_S}} \quad ; \quad \mathcal{P}_{\text{sao đôi}} = \frac{32}{5}\frac{G^4}{c^5}\frac{(m_1 m_2)^2(m_1 + m_2)}{r^5}`,
          },
        ],
        variables: [
          { symbol: String.raw`b`, meaning: 'Tham số va chạm (khoảng cách gần nhất từ tia sáng tới tâm khối lượng $M$)', unit: 'm' },
          { symbol: String.raw`Q_{ij}`, meaning: 'Tensor mômen tứ cực khối lượng rút gọn không vết ($Q_{ij} = \\int \\rho(x_i x_j - \\frac{1}{3}r^2\\delta_{ij})\\,\\mathrm{d}^3 x$)', unit: 'kg·m²' },
          { symbol: String.raw`\mathcal{P}_{\text{GW}}`, meaning: 'Công suất phát bức xạ sóng hấp dẫn', unit: 'W' },
        ],
        applicableCondition: String.raw`Công thức $\Delta\theta$ và độ trễ Shapiro áp dụng trong trường hấp dẫn yếu ($R_s \ll b$); công thức tứ cực sóng hấp dẫn đúng trong xấp xỉ chuyển động chậm ($v \ll c$) và trường yếu.`,
      },
    ],
    applicableConditions: [
      String.raw`Hệ thống định vị vệ tinh GPS bắt buộc hiệu chỉnh CẢ giãn nở thời gian tương đối hẹp (chậm $-7\unit{\mu s}/\text{ngày}$) và tương đối rộng (nhanh $+45\unit{\mu s}/\text{ngày}$), tổng cộng $+38\unit{\mu s}/\text{ngày}$ để không sai lệch hàng chục km mỗi ngày.`,
    ],
    pitfalls: [
      String.raw`Tại $r = R_s$ (chân trời sự kiện Schwarzschild) KHÔNG phải kì dị vật lí thực sự mà chỉ là kì dị tọa độ (biến mất trong tọa độ Kruskal–Szekeres); kì dị độ cong thực sự nằm tại tâm $r = 0$.`,
    ],
    examples: [
      {
        id: 'ex-mp-2-1',
        title: 'Góc lệch ánh sáng sao đi sát mép Mặt Trời (Thí nghiệm Eddington 1919)',
        problem: String.raw`Tính góc lệch $\Delta\theta$ của tia sáng đi sát bề mặt Mặt Trời ($M_\odot = 1,989\times 10^{30}\unit{kg}$, $b = R_\odot = 6,96\times 10^8\unit{m}$, $G = 6,674\times 10^{-11}\unit{m^3/(kg\cdot s^2)}$, $c = 3\times 10^8\unit{m/s}$).`,
        solution: String.raw`Áp dụng công thức Einstein $\Delta\theta = \frac{4 G M_\odot}{c^2 R_\odot}$:
$$\Delta\theta = \frac{4 \cdot 6,674\times 10^{-11} \cdot 1,989\times 10^{30}}{(3\times 10^8)^2 \cdot 6,96\times 10^8} \approx 8,48\times 10^{-6}\unit{rad}.$$
Đổi sang giây cung ($1\unit{rad} \approx 206\,265''$): $\Delta\theta \approx 1,75''$ (xác nhận bởi Arthur Eddington năm 1919).`,
        answer: String.raw`$\Delta\theta \approx 1,75''$`,
      },
    ],
    relatedTopic: 'Động lực học',
    tags: ['thuyết tương đối rộng', 'trắc địa', 'christoffel', 'riemann', 'einstein', 'schwarzschild', 'shapiro', 'sóng hấp dẫn'],
  },

  // =========================================================================
  // NHÓM 3: CƠ HỌC LƯỢNG TỬ
  // =========================================================================
  {
    id: 'enc-mp-3-co-hoc-luong-tu',
    grade: 12,
    domainId: 'quantum-mechanics',
    level: 'modern',
    chapterId: 'enc-mp-c3',
    chapterTitle: 'Vật lí Hiện đại 3 · Cơ học Lượng tử (Từ Planck–Schrödinger đến Dirac & Bell)',
    title: 'Cơ học Lượng tử toàn diện: Compton, Heisenberg, Schrödinger, Giếng thế, Dao động tử, WKB, Pauli, Hiđrô, Nhiễu loạn, Fermi, Born, Dirac & Bell',
    summary: String.raw`Bộ từ điển đầy đủ nhất của Cơ học Lượng tử từ phổ thông đến đại học & lượng tử tương đối tính: lượng tử Planck, quang điện Einstein, tán xạ Compton, de Broglie, bất định Heisenberg tổng quát, Schrödinger & dòng xác suất, giếng thế 1D vô hạn/hữu hạn, dao động tử $\hat{a}, \hat{a}^\dagger$, đường hầm WKB, mômen động lượng & spin/Pauli, nguyên tử Hiđrô, Zeeman & Stark, nhiễu loạn bậc 1–2, biến phân, quy tắc vàng Fermi, tán xạ Born, Klein–Gordon & Dirac, ma trận mật độ và bất đẳng thức Bell CHSH.`,
    keyPoints: [
      String.raw`Trạng thái lượng tử được biểu diễn bởi vectơ $|\psi\rangle$ trong không gian Hilbert; mọi đại lượng đo được ứng với một toán tử Hermite có trị riêng thực.`,
      String.raw`Bất định Heisenberg tổng quát $\sigma_A\sigma_B \ge \frac{1}{2}|\langle[\hat{A},\hat{B}]\rangle|$ là hệ quả trực tiếp của toán tử không giao hoán trong cơ học lượng tử.`,
      String.raw`Các công cụ giải gần đúng (nhiễu loạn dừng, biến phân Rayleigh–Ritz, quy tắc vàng Fermi, xấp xỉ tán xạ Born, WKB) cho phép giải hầu hết mọi bài toán nguyên tử, phân tử và chất rắn thực tế.`,
      String.raw`Phương trình Dirac thống nhất cơ học lượng tử với thuyết tương đối hẹp, tự nhiên sinh ra spin $1/2$, tỉ số từ hồi chuyển $g = 2$ và tiên đoán sự tồn tại của phản vật chất (positron).`,
    ],
    formulas: [
      {
        id: 'f-mp-3-1',
        name: 'Lượng tử Planck, Quang điện Einstein, Tán xạ Compton & Sóng de Broglie',
        latex: String.raw`E = h f = \hbar\omega \quad ; \quad \frac{h c}{\lambda} = A + K_{\max} \quad ; \quad \Delta\lambda = \frac{h}{m_e c}(1 - \cos\theta) \quad ; \quad \lambda = \frac{h}{p}`,
        corollaries: [
          {
            label: String.raw`Bước sóng Compton của electron $\lambda_C$ & Giới hạn quang điện $\lambda_0$`,
            latex: String.raw`\lambda_C = \frac{h}{m_e c} \approx 2,426\times 10^{-12}\unit{m} = 2,426\unit{pm} \quad ; \quad \lambda_0 = \frac{h c}{A}`,
          },
        ],
        variables: [
          { symbol: String.raw`A, K_{\max}`, meaning: 'Công thoát của kim loại và động năng ban đầu cực đại của quang electron', unit: 'J hoặc eV' },
          { symbol: String.raw`\theta`, meaning: 'Góc tán xạ của photon tia X trên electron tự do đứng yên (Compton)', unit: 'rad (°)' },
        ],
        applicableCondition: String.raw`Tán xạ Compton xét va chạm đàn hồi tương đối tính giữa photon và electron tự do (năng lượng photon lớn hơn nhiều năng lượng liên kết electron).`,
      },
      {
        id: 'f-mp-3-2',
        name: 'Hệ thức bất định Heisenberg & Dạng tổng quát Giao hoán tử (Robertson)',
        latex: String.raw`\Delta x \cdot \Delta p_x \ge \frac{\hbar}{2} \quad ; \quad \Delta E \cdot \Delta t \ge \frac{\hbar}{2} \quad ; \quad \sigma_A \sigma_B \ge \frac{1}{2}\left|\langle[\hat{A}, \hat{B}]\rangle\right|`,
        corollaries: [
          {
            label: String.raw`Hệ thức giao hoán chính tắc cơ bản`,
            latex: String.raw`[\hat{x}_j, \hat{p}_k] = i\hbar\delta_{jk} \quad \left(\hat{p}_k = -i\hbar\pdv{}{x_k}\right)`,
          },
        ],
        variables: [
          { symbol: String.raw`\sigma_A, \sigma_B`, meaning: 'Độ lệch chuẩn lượng tử của hai đại lượng vật lí $\\hat{A}, \\hat{B}$', unit: 'tùy đại lượng' },
          { symbol: String.raw`[\hat{A}, \hat{B}]`, meaning: String.raw`Giao hoán tử $\hat{A}\hat{B} - \hat{B}\hat{A}$`, unit: 'tích đơn vị $A, B$' },
        ],
        applicableCondition: String.raw`Đúng cho mọi trạng thái lượng tử bất kể độ chính xác của thiết bị đo; dấu "$=$" trong $\Delta x\Delta p_x = \hbar/2$ đạt được với bó sóng Gauss.`,
      },
      {
        id: 'f-mp-3-3',
        name: 'Phương trình Schrödinger (Phụ thuộc & Dừng), Mật độ & Dòng xác suất',
        latex: String.raw`i\hbar\pdv{\psi}{t} = \left(-\frac{\hbar^2}{2m}\nabla^2 + V(\vec{r}, t)\right)\psi \quad ; \quad \hat{H}\psi(\vec{r}) = E\psi(\vec{r})`,
        corollaries: [
          {
            label: String.raw`Mật độ xác suất $\rho$, Dòng xác suất $\vec{j}$ & Phương trình liên tục xác suất`,
            latex: String.raw`\rho = |\psi|^2, \quad \vec{j} = \frac{\hbar}{2 m i}\left(\psi^*\nabla\psi - \psi\nabla\psi^*\right) \quad ; \quad \pdv{\rho}{t} + \nabla\cdot\vec{j} = 0`,
          },
        ],
        variables: [
          { symbol: String.raw`\psi(\vec{r}, t)`, meaning: String.raw`Hàm sóng chuẩn hóa ($\int |\psi|^2\,\mathrm{d}^3 r = 1$)`, unit: 'm⁻³/²' },
          { symbol: String.raw`\vec{j}`, meaning: 'Mật độ dòng xác suất', unit: 'm⁻²·s⁻¹' },
        ],
        applicableCondition: String.raw`Cơ học lượng tử phi tương đối tính ($v \ll c$, số hạt bảo toàn, bỏ qua tương tác spin–quỹ đạo và tạo/hủy cặp).`,
      },
      {
        id: 'f-mp-3-4',
        name: 'Giếng thế 1D (Vô hạn / Hữu hạn), Dao động tử điều hòa (â, â†) & Đường hầm WKB',
        latex: String.raw`E_{n,\text{giếng}} = \frac{n^2\pi^2\hbar^2}{2 m L^2} \quad ; \quad \hat{H}_{\text{DĐ}} = \hbar\omega\left(\hat{a}^\dagger\hat{a} + \frac{1}{2}\right), \quad E_n = \left(n + \frac{1}{2}\right)\hbar\omega`,
        corollaries: [
          {
            label: String.raw`Hàm sóng giếng vô hạn & Phương trình trị riêng giếng thế hữu hạn (rộng $L$, sâu $V_0$)`,
            latex: String.raw`\psi_n(x) = \sqrt{\frac{2}{L}}\sin\left(\frac{n\pi x}{L}\right) \quad ; \quad \text{Giếng hữu hạn: } \tan\left(\frac{k L}{2}\right) = \frac{\kappa}{k} \ (\text{chẵn}), \quad -\cot\left(\frac{k L}{2}\right) = \frac{\kappa}{k} \ (\text{lẻ})`,
            note: String.raw`Với $k = \sqrt{2mE}/\hbar$ và $\kappa = \sqrt{2m(V_0 - E)}/\hbar$.`,
          },
          {
            label: String.raw`Toán tử sinh hủy $(\hat{a}, \hat{a}^\dagger)$ & Hệ số truyền qua hiệu ứng đường hầm (WKB)`,
            latex: String.raw`[\hat{a}, \hat{a}^\dagger] = 1, \quad \hat{a}|n\rangle = \sqrt{n}|n-1\rangle, \quad \hat{a}^\dagger|n\rangle = \sqrt{n+1}|n+1\rangle \quad ; \quad T_{\text{WKB}} \approx \exp\left(-\frac{2}{\hbar}\int_{x_1}^{x_2}\sqrt{2m(V(x) - E)}\,\mathrm{d}x\right)`,
          },
        ],
        variables: [
          { symbol: String.raw`\hat{a}, \hat{a}^\dagger`, meaning: 'Toán tử hạ (hủy) và toán tử nâng (sinh) lượng tử năng lượng $\\hbar\\omega$', unit: 'không thứ nguyên' },
          { symbol: String.raw`T_{\text{WKB}}`, meaning: 'Xác suất xuyên hầm qua hàng rào thế $V(x) > E$ giữa hai điểm quay $x_1, x_2$', unit: 'không thứ nguyên' },
        ],
        applicableCondition: String.raw`Xấp xỉ bán cổ điển WKB chính xác khi thế năng $V(x)$ biến thiên chậm trên quy mô bước sóng de Broglie và hàng rào đủ dày ($T_{\text{WKB}} \ll 1$).`,
      },
      {
        id: 'f-mp-3-5',
        name: 'Mômen động lượng (L², L_z), Spin 1/2 & Ba Ma trận Pauli',
        latex: String.raw`\hat{L}^2|l, m\rangle = \hbar^2 l(l + 1)|l, m\rangle \quad ; \quad \hat{L}_z|l, m\rangle = m\hbar|l, m\rangle \quad ; \quad [\hat{L}_i, \hat{L}_j] = i\hbar\varepsilon_{ijk}\hat{L}_k`,
        corollaries: [
          {
            label: String.raw`Toán tử Spin $\hat{\vec{S}} = \frac{\hbar}{2}\vec{\sigma}$ & Ba Ma trận Pauli ($\sigma_x, \sigma_y, \sigma_z$)`,
            latex: String.raw`\sigma_x = \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}, \quad \sigma_y = \begin{pmatrix} 0 & -i \\ i & 0 \end{pmatrix}, \quad \sigma_z = \begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix} \quad ; \quad \sigma_i\sigma_j = \delta_{ij} I + i\varepsilon_{ijk}\sigma_k`,
          },
        ],
        variables: [
          { symbol: String.raw`l, m`, meaning: String.raw`Số lượng tử quỹ đạo ($l = 0,1,2,\dots$) và số lượng tử từ ($m = -l,\dots,+l$)`, unit: 'không thứ nguyên' },
          { symbol: String.raw`\sigma_x, \sigma_y, \sigma_z`, meaning: 'Bộ ba ma trận Hermite đơn vị Pauli cho hệ spin 1/2 (qubit)', unit: 'không thứ nguyên' },
        ],
        applicableCondition: String.raw`Đại số $[\hat{J}_i, \hat{J}_j] = i\hbar\varepsilon_{ijk}\hat{J}_k$ đúng cho cả mômen quỹ đạo ($l$ nguyên), spin ($s$ bán nguyên/nguyên) và mômen toàn phần $\vec{J} = \vec{L} + \vec{S}$.`,
      },
      {
        id: 'f-mp-3-6',
        name: 'Nguyên tử Hiđrô (Năng lượng, Hàm sóng, 4 Số lượng tử) & Hiệu ứng Zeeman – Stark',
        latex: String.raw`E_n = -\frac{m_e e^4}{2(4\pi\varepsilon_0)^2\hbar^2 n^2} = -\frac{13,6\unit{eV}}{n^2} \quad ; \quad \psi_{n, l, m}(r, \theta, \varphi) = R_{nl}(r) Y_l^m(\theta, \varphi)`,
        corollaries: [
          {
            label: String.raw`4 Số lượng tử $(n, l, m_l, m_s)$ & Trạng thái cơ bản $1s$ của Hiđrô`,
            latex: String.raw`n \ge 1,\; 0 \le l \le n - 1,\; |m_l| \le l,\; m_s = \pm\frac{1}{2} \quad ; \quad \psi_{100}(r) = \frac{1}{\sqrt{\pi a_0^3}}e^{-r/a_0}`,
          },
          {
            label: String.raw`Hiệu ứng Zeeman (tách mức trong từ trường $B$) & Hiệu ứng Stark (trong điện trường $\mathcal{E}$)`,
            latex: String.raw`\Delta E_{\text{Zeeman}} = g_J m_J \mu_B B \quad ; \quad \Delta E_{\text{Stark}}^{(1)}(n=2) = \pm 3 e a_0\mathcal{E}, \quad \Delta E_{\text{Stark}}^{(2)} = -\frac{1}{2}\alpha_p\mathcal{E}^2`,
            note: String.raw`Thừa số Landé: $g_J = 1 + \frac{J(J+1) + S(S+1) - L(L+1)}{2J(J+1)}$; Zeeman thường có $g_J = 1$.`,
          },
        ],
        variables: [
          { symbol: String.raw`Y_l^m(\theta, \varphi)`, meaning: 'Hàm điều hòa cầu (spherical harmonics)', unit: 'không thứ nguyên' },
          { symbol: String.raw`\mu_B, \alpha_p`, meaning: 'Manhêtôn Bohr và độ phân cực điện nguyên tử', unit: 'J/T ; C·m²/V' },
        ],
        applicableCondition: String.raw`Mức năng lượng $E_n = -13,6/n^2\unit{eV}$ bỏ qua cấu trúc tinh (tương tác spin–quỹ đạo, hiệu chỉnh tương đối tính) và dịch chuyển Lamb; hiệu ứng Stark bậc 1 chỉ có ở trạng thái suy biến đối xứng như $n \ge 2$ của Hiđrô.`,
      },
      {
        id: 'f-mp-3-7',
        name: 'Lí thuyết Nhiễu loạn (Bậc 1–2), Nguyên lí Biến phân, Quy tắc vàng Fermi & Tán xạ Born',
        latex: String.raw`E_n^{(1)} = \langle n^{(0)}|\hat{H}'|n^{(0)}\rangle \quad ; \quad E_n^{(2)} = \sum_{k \neq n}\frac{|\langle k^{(0)}|\hat{H}'|n^{(0)}\rangle|^2}{E_n^{(0)} - E_k^{(0)}} \quad ; \quad E_0 \le \frac{\langle\psi|\hat{H}|\psi\rangle}{\langle\psi|\psi\rangle}`,
        corollaries: [
          {
            label: String.raw`Quy tắc vàng Fermi (tốc độ chuyển mức $\Gamma_{i\to f}$) & Xấp xỉ tán xạ Born bậc nhất`,
            latex: String.raw`\Gamma_{i\to f} = \frac{2\pi}{\hbar}|\langle f|\hat{H}'|i\rangle|^2 \rho(E_f) \quad ; \quad f_{\text{Born}}(\vec{q}) = -\frac{m}{2\pi\hbar^2}\int e^{-i\vec{q}\cdot\vec{r}'}V(\vec{r}')\,\mathrm{d}^3 r', \quad \dv{\sigma}{\Omega} = |f|^2`,
          },
        ],
        variables: [
          { symbol: String.raw`\hat{H}'`, meaning: 'Hamiltonian nhiễu loạn nhỏ tác động lên hệ $\\hat{H}_0$', unit: 'J' },
          { symbol: String.raw`\rho(E_f)`, meaning: 'Mật độ trạng thái cuối tại năng lượng $E_f$', unit: 'J⁻¹' },
          { symbol: String.raw`\vec{q} = \vec{k}_f - \vec{k}_i`, meaning: 'Vectơ truyền sóng trong tán xạ đàn hồi', unit: 'm⁻¹' },
        ],
        applicableCondition: String.raw`Nhiễu loạn không suy biến đòi hỏi $|\langle k|\hat{H}'|n\rangle| \ll |E_n^{(0)} - E_k^{(0)}|$; xấp xỉ Born chính xác ở năng lượng hạt tới cao hoặc thế tán xạ yếu.`,
      },
      {
        id: 'f-mp-3-8',
        name: 'Phương trình Klein–Gordon & Dirac, Ma trận mật độ & Bất đẳng thức Bell (CHSH)',
        latex: String.raw`\left(\square + \frac{m^2 c^2}{\hbar^2}\right)\phi = 0 \ (\text{Klein–Gordon}) \quad ; \quad \left(i\hbar\gamma^\mu\partial_\mu - m c\right)\psi = 0 \ (\text{Dirac})`,
        corollaries: [
          {
            label: String.raw`Ma trận mật độ $\hat{\rho}$, Giá trị kỳ vọng & Entropy lượng tử von Neumann`,
            latex: String.raw`\hat{\rho} = \sum_i p_i |\psi_i\rangle\langle\psi_i|, \quad \langle\hat{A}\rangle = \mathrm{Tr}(\hat{\rho}\hat{A}), \quad \mathrm{Tr}(\hat{\rho}^2) \le 1 \quad ; \quad S_{\text{vN}} = -\mathrm{Tr}(\hat{\rho}\ln\hat{\rho})`,
          },
          {
            label: String.raw`Bất đẳng thức Bell (dạng CHSH) & Giới hạn vi phạm lượng tử Tsirelson`,
            latex: String.raw`|S_{\text{CHSH}}| = |E(a, b) - E(a, b') + E(a', b) + E(a', b')| \le 2 \ (\text{biến ẩn cục bộ}) \quad ; \quad |S|_{\max,\text{QM}} = 2\sqrt{2}`,
          },
        ],
        variables: [
          { symbol: String.raw`\gamma^\mu`, meaning: String.raw`Bốn ma trận Dirac $4\times 4$ thỏa đại số Clifford $\{\gamma^\mu, \gamma^\nu\} = 2\eta^{\mu\nu} I$`, unit: 'không thứ nguyên' },
          { symbol: String.raw`\hat{\rho}`, meaning: String.raw`Toán tử ma trận mật độ mô tả trạng thái thuần ($\mathrm{Tr}\hat{\rho}^2 = 1$) hoặc hỗn hợp ($< 1$)`, unit: 'không thứ nguyên' },
          { symbol: String.raw`E(a, b)`, meaning: 'Hệ số tương quan đo spin của cặp hạt vướng víu theo hai hướng $a, b$', unit: 'không thứ nguyên' },
        ],
        applicableCondition: String.raw`Klein–Gordon mô tả trường boson vô hướng (spin 0 như Boson Higgs); Dirac mô tả fermion spin $1/2$ (electron, quark) tương đối tính; vi phạm bất đẳng thức CHSH ($2 < |S| \le 2\sqrt{2}$) loại bỏ mọi lý thuyết biến ẩn cục bộ.`,
      },
    ],
    applicableConditions: [
      String.raw`Ở thang năng lượng tạo/hủy hạt ($E \gtrsim 2 m_0 c^2$), các phương trình 1 hạt (Klein–Gordon, Dirac) được nâng cấp lên Lý thuyết Trường Lượng tử (QFT) bằng lượng tử hóa lần hai.`,
    ],
    pitfalls: [
      String.raw`Năng lượng mức cơ bản của dao động tử điều hòa lượng tử KHÔNG bằng $0$ mà bằng năng lượng điểm không $E_0 = \frac{1}{2}\hbar\omega$ (hệ quả trực tiếp của bất định Heisenberg).`,
      String.raw`Ma trận mật độ phân biệt rõ "chồng chất lượng tử kết hợp" (có các phần tử ngoài đường chéo khác $0$) với "hỗn hợp thống kê cổ điển" (chỉ có phần tử trên đường chéo).`,
    ],
    examples: [
      {
        id: 'ex-mp-3-1',
        title: 'Độ dịch bước sóng tán xạ Compton vuông góc',
        problem: String.raw`Một photon tia X có bước sóng $\lambda = 50\unit{pm}$ tán xạ Compton trên electron tự do đứng yên theo góc $\theta = 90\degree$. Tính bước sóng $\lambda'$ của photon sau tán xạ (biết $\lambda_C = 2,426\unit{pm}$).`,
        solution: String.raw`Áp dụng công thức tán xạ Compton:
$$\Delta\lambda = \lambda_C(1 - \cos 90\degree) = 2,426 \cdot (1 - 0) = 2,426\unit{pm}.$$
Bước sóng photon sau tán xạ:
$$\lambda' = \lambda + \Delta\lambda = 50 + 2,426 = 52,426\unit{pm}.$$`,
        answer: String.raw`$\lambda' \approx 52,43\unit{pm}$`,
      },
    ],
    relatedTopic: 'Vật lí hạt nhân',
    tags: ['cơ học lượng tử', 'schrödinger', 'heisenberg', 'compton', 'wkb', 'pauli', 'hiđrô', 'nhiễu loạn', 'dirac', 'bell chsh'],
  },

  // =========================================================================
  // NHÓM 4: VẬT LÍ HẠT NHÂN & HẠT CƠ BẢN
  // =========================================================================
  {
    id: 'enc-mp-4-hat-nhan-hat-co-ban',
    grade: 12,
    domainId: 'nuclear-particle',
    level: 'modern',
    chapterId: 'enc-mp-c4',
    chapterTitle: 'Vật lí Hiện đại 4 · Vật lí Hạt nhân, Phóng xạ & Hạt cơ bản',
    title: 'Vật lí Hạt nhân & Hạt cơ bản: Bethe–Weizsäcker, Phóng xạ, Carbon-14, Rutherford, Phân–Nhiệt hạch & Gell-Mann–Nishijima',
    summary: String.raw`Tổng hợp trọn vẹn Vật lí Hạt nhân (từ GDPT 2018 đến Đại học) và Vật lí Hạt cơ bản: bán kính hạt nhân $R = R_0 A^{1/3}$, độ hụt khối–năng lượng liên kết, công thức bán thực nghiệm Bethe–Weizsäcker, các phân rã phóng xạ ($\alpha, \beta^-, \beta^+, \gamma$), độ phóng xạ & định tuổi Carbon-14, năng lượng phản ứng $Q$ & bảo toàn, tán xạ Rutherford, phân hạch–nhiệt hạch, hệ thức Gell-Mann–Nishijima và các định luật bảo toàn hạt cơ bản.`,
    keyPoints: [
      String.raw`Thể tích hạt nhân tỉ lệ thuận với số nucleon $A$ ($R = R_0 A^{1/3}$), chứng tỏ mật độ vật chất hạt nhân gần như không đổi ($\rho \approx 2,3\times 10^{17}\unit{kg/m^3}$) cho mọi nguyên tố.`,
      String.raw`Công thức bán thực nghiệm Bethe–Weizsäcker (mô hình giọt chất lỏng) giải thích định lượng toàn bộ đường cong năng lượng liên kết riêng (đạt đỉnh quanh $^{56}\text{Fe}$) qua 5 số hạng: thể tích, bề mặt, đẩy Coulomb, bất đối xứng và ghép đôi.`,
      String.raw`Thí nghiệm tán xạ lá vàng Rutherford chứng minh điện tích dương tập trung trong hạt nhân cực nhỏ; tiết diện tán xạ tỉ lệ nghịch với $\sin^4(\theta/2)$.`,
      String.raw`Hệ thức Gell-Mann–Nishijima liên kết điện tích $Q$ với hình chiếu isospin $I_3$, số baryon $B$ và số lạ $S$, đặt nền móng trực tiếp cho mô hình Quark của Mô hình Chuẩn.`,
    ],
    formulas: [
      {
        id: 'f-mp-4-1',
        name: 'Bán kính hạt nhân, Độ hụt khối, Năng lượng liên kết & Công thức Bethe–Weizsäcker',
        latex: String.raw`R = R_0 A^{1/3} \ (R_0 \approx 1,2\unit{fm}) \quad ; \quad \Delta m = Z m_p + (A - Z)m_n - m_X \quad ; \quad E_{\text{lk}} = \Delta m\cdot c^2, \quad \varepsilon = \frac{E_{\text{lk}}}{A}`,
        corollaries: [
          {
            label: String.raw`Công thức khối lượng bán thực nghiệm Bethe–Weizsäcker (Mô hình giọt lỏng)`,
            latex: String.raw`B(A, Z) = a_V A - a_S A^{2/3} - a_C\frac{Z(Z - 1)}{A^{1/3}} - a_A\frac{(A - 2Z)^2}{A} + \delta(A, Z)`,
            note: String.raw`Các hệ số điển hình (MeV): $a_V \approx 15,8$; $a_S \approx 18,3$; $a_C \approx 0,714$; $a_A \approx 23,2$; $\delta = +a_P A^{-1/2}$ (chẵn–chẵn), $0$ (chẵn–lẻ), $-a_P A^{-1/2}$ (lẻ–lẻ).`,
          },
        ],
        variables: [
          { symbol: String.raw`Z, A`, meaning: 'Số proton (nguyên tử số) và số khối (tổng nucleon $Z + N$)', unit: 'số nguyên' },
          { symbol: String.raw`\Delta m, \varepsilon`, meaning: String.raw`Độ hụt khối ($1\unit{u}\cdot c^2 \approx 931,5\unit{MeV}$) và năng lượng liên kết riêng`, unit: 'u (kg) ; MeV/nu' },
        ],
        applicableCondition: String.raw`Bethe–Weizsäcker mô tả tốt hạt nhân trung bình và nặng ($A \gtrsim 20$), bỏ qua hiệu ứng vỏ hạt nhân tại các số thần kì ($2, 8, 20, 28, 50, 82, 126$).`,
      },
      {
        id: 'f-mp-4-2',
        name: 'Phóng xạ (α, β⁻, β⁺, γ), Chu kì bán rã, Độ phóng xạ & Định tuổi Carbon-14',
        latex: String.raw`N(t) = N_0 2^{-t/T} = N_0 e^{-\lambda t} \quad ; \quad \lambda = \frac{\ln 2}{T} \quad ; \quad H(t) = \lambda N(t) = H_0 2^{-t/T}`,
        corollaries: [
          {
            label: String.raw`4 phương trình phân rã cơ bản ($\alpha, \beta^-, \beta^+, \gamma$)`,
            latex: String.raw`\begin{aligned} ^A_Z X &\to {}^{A-4}_{Z-2}Y + {}^4_2\text{He} \ (\alpha) & ^A_Z X &\to {}^A_{Z+1}Y + e^- + \bar{\nu}_e \ (\beta^-) \\ ^A_Z X &\to {}^A_{Z-1}Y + e^+ + \nu_e \ (\beta^+) & ^A_Z X^* &\to {}^A_Z X + \gamma \ (\text{chuyển mức}) \end{aligned}`,
          },
          {
            label: String.raw`Công thức định tuổi cổ vật bằng đồng vị Carbon-14 ($T \approx 5730\text{ năm}$)`,
            latex: String.raw`t = \frac{T}{\ln 2}\ln\left(\frac{H_0}{H}\right) = \frac{T}{\ln 2}\ln\left(\frac{N_0}{N}\right)`,
          },
        ],
        variables: [
          { symbol: String.raw`T, \lambda`, meaning: 'Chu kì bán rã và hằng số phóng xạ', unit: 's ; s⁻¹' },
          { symbol: String.raw`H`, meaning: String.raw`Độ phóng xạ ($1\unit{Bq} = 1$ phân rã/s; $1\unit{Ci} = 3,7\times 10^{10}\unit{Bq}$)`, unit: 'Bq (Ci)' },
        ],
        applicableCondition: String.raw`Quy luật thống kê chính xác khi $N_0 \gg 1$; định tuổi $^{14}\text{C}$ hiệu quả cho mẫu hữu cơ có tuổi từ vài trăm đến khoảng $50\,000\text{ năm}$.`,
      },
      {
        id: 'f-mp-4-3',
        name: 'Phản ứng hạt nhân (Năng lượng Q, 4 Bảo toàn), Tán xạ Rutherford, Phân hạch & Nhiệt hạch',
        latex: String.raw`Q = (m_{\text{trước}} - m_{\text{sau}})c^2 = \sum K_{\text{sau}} - \sum K_{\text{trước}} = \sum E_{\text{lk, sau}} - \sum E_{\text{lk, trước}}`,
        corollaries: [
          {
            label: String.raw`4 định luật bảo toàn & Tiết diện tán xạ vi phân Rutherford`,
            latex: String.raw`\sum A = \text{const},\; \sum Z = \text{const},\; \sum\vec{p} = \text{const},\; \sum E = \text{const} \quad ; \quad \dv{\sigma}{\Omega} = \left(\frac{Z_1 Z_2 e^2}{16\pi\varepsilon_0 K}\right)^2\frac{1}{\sin^4(\theta / 2)}`,
          },
          {
            label: String.raw`Phản ứng Phân hạch Urani-235 & Phản ứng Nhiệt hạch D–T (Tiêu chuẩn Lawson)`,
            latex: String.raw`^{235}_{92}\text{U} + {}^1_0 n \to X + Y + k\,{}^1_0 n + (\approx 200\unit{MeV}) \quad ; \quad ^2_1\text{H} + {}^3_1\text{H} \to {}^4_2\text{He} + {}^1_0 n + 17,6\unit{MeV}`,
            note: String.raw`Tiêu chuẩn Lawson để nhiệt hạch D–T tự duy trì: $n T \tau_E \gtrsim 3\times 10^{21}\unit{keV\cdot s/m^3}$.`,
          },
        ],
        variables: [
          { symbol: String.raw`Q`, meaning: 'Năng lượng phản ứng hạt nhân ($Q > 0$: tỏa năng lượng; $Q < 0$: thu năng lượng)', unit: 'MeV hoặc J' },
          { symbol: String.raw`\dv{\sigma}{\Omega}`, meaning: 'Tiết diện tán xạ vi phân Rutherford theo góc lệch $\\theta$', unit: 'm²/sr (barn/sr)' },
        ],
        applicableCondition: String.raw`Tán xạ Rutherford giả thiết hạt $\alpha$ phi tương đối tính, tương tác thuần Coulomb (khoảng cách tiếp cận gần nhất $r_{\min} > R_{\text{hạt nhân}}$ để lực hạt nhân mạnh chưa can thiệp).`,
      },
      {
        id: 'f-mp-4-4',
        name: 'Hệ thức Gell-Mann–Nishijima & Các định luật bảo toàn Hạt cơ bản (Q, B, L, I₃, S)',
        latex: String.raw`Q = I_3 + \frac{1}{2}(B + S) = I_3 + \frac{Y}{2} \quad ; \quad Q_{\text{6 quark}} = I_3 + \frac{1}{2}(B + S + C + B' + T_{\text{top}})`,
        corollaries: [
          {
            label: String.raw`Bảng quy tắc bảo toàn số lượng tử trong 3 tương tác hạt cơ bản (Mạnh, Điện từ, Yếu)`,
            latex: String.raw`\begin{aligned} Q, \; B, \; L_{\text{tổng}} &: \text{ Bảo toàn trong MỌI tương tác (Mạnh, Điện từ, Yếu)} \\ I_3, \; S, \; C, \; P \ (\text{chẵn lẻ}) &: \text{ Bảo toàn trong Mạnh \& Điện từ; có thể VI PHẠM trong Yếu} \\ I \ (\text{Isospin toàn phần}) &: \text{ Chỉ bảo toàn trong tương tác Mạnh (QCD)} \end{aligned}`,
          },
        ],
        variables: [
          { symbol: String.raw`Q, B, L`, meaning: String.raw`Điện tích (theo $e$), số Baryon (quark: $+1/3$, nucleon: $+1$) và số Lepton ($e^-,\nu_e: +1$)`, unit: 'không thứ nguyên' },
          { symbol: String.raw`I_3, S, Y`, meaning: String.raw`Hình chiếu Isospin thứ 3, số lạ (quark $s$: $S=-1$) và siêu tích $Y = B + S$`, unit: 'không thứ nguyên' },
        ],
        applicableCondition: String.raw`Phản ứng hạt cơ bản chỉ xảy ra được khi thỏa đồng thời bảo toàn năng lượng–động lượng tương đối tính và các số lượng tử tương ứng với tương tác chi phối.`,
      },
    ],
    applicableConditions: [
      String.raw`Trong mọi phản ứng hạt nhân KHÔNG có định luật bảo toàn khối lượng nghỉ (một phần khối lượng nghỉ chuyển hóa thành động năng hoặc năng lượng photon theo $\Delta E = \Delta m\cdot c^2$).`,
    ],
    pitfalls: [
      String.raw`Khi tính $Q$ theo năng lượng liên kết phải lấy (SAU $-$ TRƯỚC): $Q = \sum E_{\text{lk, sau}} - \sum E_{\text{lk, trước}}$, NGƯỢC dấu với cách tính theo khối lượng (TRƯỚC $-$ SAU)!`,
      String.raw`Nhầm số lạ của quark lạ $s$: theo quy ước lịch sử, quark $s$ có $S = -1$ (còn phản quark $\bar{s}$ có $S = +1$).`,
    ],
    examples: [
      {
        id: 'ex-mp-4-1',
        title: 'Kiểm tra khả năng xảy ra phản ứng hạt cơ bản bằng định luật bảo toàn',
        problem: String.raw`Xét phản ứng tán xạ mạnh $\pi^- + p \to K^0 + \Lambda^0$. Biết $\pi^- (Q=-1, B=0, S=0)$, $p (Q=+1, B=+1, S=0)$, $K^0 (Q=0, B=0, S=+1)$ và $\Lambda^0 (Q=0, B=+1, S=-1)$. Kiểm tra sự bảo toàn $Q, B, S$ và tính $I_3$ của $\Lambda^0$ bằng hệ thức Gell-Mann–Nishijima.`,
        solution: String.raw`1) Kiểm tra bảo toàn hai vế:
- Điện tích $Q$: $(-1) + (+1) = 0 + 0 = 0$ (bảo toàn).
- Số Baryon $B$: $0 + 1 = 0 + 1 = +1$ (bảo toàn).
- Số lạ $S$: $0 + 0 = (+1) + (-1) = 0$ (bảo toàn $\Rightarrow$ phản ứng xảy ra nhanh qua tương tác Mạnh!).
2) Từ $Q = I_3 + \frac{1}{2}(B + S)$ cho hạt $\Lambda^0$:
$$0 = I_3 + \frac{1}{2}(1 - 1) \Rightarrow I_3(\Lambda^0) = 0.$$`,
        answer: String.raw`Bảo toàn đầy đủ $Q, B, S$ (tương tác Mạnh); $I_3(\Lambda^0) = 0$`,
      },
    ],
    relatedTopic: 'Vật lí hạt nhân',
    tags: ['hạt nhân', 'bethe-weizsäcker', 'phóng xạ', 'carbon-14', 'rutherford', 'phân hạch', 'nhiệt hạch', 'gell-mann-nishijima'],
  },
];
