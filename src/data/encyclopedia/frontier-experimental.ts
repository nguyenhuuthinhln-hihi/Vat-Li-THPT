import type { Lesson } from '../../types';

/**
 * Từ điển Công thức 3 Chuyên ngành Cuối:
 *  - Vật lí Nguyên tử, Phân tử & Quang phổ (Domain 8: atomic-molecular)
 *  - Vật lí Vật chất ngưng tụ & Chất rắn (Domain 9: condensed-matter)
 *  - Vật lí Thiên văn & Vũ trụ học (Domain 11: astrophysics-cosmology)
 *  - Vật lí Thực nghiệm & Xử lí sai số (Domain 12: experimental-physics)
 *
 * Toàn bộ công thức LaTeX dùng String.raw và được kiểm duyệt nghiêm ngặt bởi scripts/audit-katex.mjs.
 */
export const FRONTIER_EXPERIMENTAL_ENCYCLOPEDIA_LESSONS: Lesson[] = [
  // =========================================================================
  // NHÓM 1A (DOMAIN 8): VẬT LÍ NGUYÊN TỬ, PHÂN TỬ & QUANG PHỔ
  // =========================================================================
  {
    id: 'enc-fe-1-nguyen-tu-phan-tu',
    grade: 12,
    domainId: 'atomic-molecular',
    level: 'olympiad',
    chapterId: 'enc-fe-c1',
    chapterTitle: 'Nguyên tử & Phân tử · Quang phổ vạch, Tia X & Cấu trúc tinh tế',
    title: 'Vật lí Nguyên tử & Phân tử: Bohr–Rydberg, Phổ Hiđrô, Moseley, Spin–Quỹ đạo & Phổ Phân tử',
    summary: String.raw`Hệ thống đầy đủ công thức Vật lí Nguyên tử, Phân tử và Quang phổ từ THPT đến Đại học: mẫu nguyên tử Bohr, công thức Rydberg có hiệu chỉnh khối lượng rút gọn, các dãy phổ vạch Hiđrô (Lyman, Balmer, Paschen), định luật Moseley tia X đặc trưng, tương tác spin–quỹ đạo và cấu trúc tinh tế, hiệu ứng Zeeman, cùng phổ quay – phổ dao động phân tử.`,
    keyPoints: [
      String.raw`Mẫu bán cổ điển Bohr lượng tử hóa mômen động lượng $L_n = n\hbar$, giải thích chính xác năng lượng mức dừng $E_n = -13,6\frac{Z^2}{n^2}\unit{eV}$ và toàn bộ các dãy quang phổ vạch của nguyên tử Hiđrô và ion giống Hiđrô.`,
      String.raw`Định luật Moseley $\sqrt{f} = a(Z - \sigma)$ cho phép xác định chính xác nguyên tử số $Z$ của nguyên tố từ bước sóng tia X đặc trưng ($K_\alpha, K_\beta$), sắp xếp đúng trật tự bảng tuần hoàn.`,
      String.raw`Tương tác spin–quỹ đạo $\hat{H}_{\text{SO}} \propto \vec{L}\cdot\vec{S}$ kết hợp hiệu chỉnh tương đối tính động năng và số hạng Darwin tách các mức năng lượng theo số lượng tử toàn phần $j$ với tỉ lệ bậc $(Z\alpha)^2 \sim 10^{-4}$ (cấu trúc tinh tế).`,
      String.raw`Phân tử có thêm bậc tự do quay (vùng vi sóng, $E_J \sim 10^{-3}\unit{eV}$) và dao động (vùng hồng ngoại, $E_v \sim 0,1\unit{eV}$), tạo nên quang phổ đám đặc trưng với hai nhánh $P$ ($\Delta J = -1$) và $R$ ($\Delta J = +1$).`,
    ],
    formulas: [
      {
        id: 'f-fe-1-1',
        name: 'Mẫu nguyên tử Bohr: Bán kính quỹ đạo, Vận tốc & Mức năng lượng dừng',
        latex: String.raw`L_n = m_e v_n r_n = n\hbar \quad ; \quad r_n = \frac{n^2}{Z} a_0 \quad ; \quad E_n = -\frac{Z^2 E_0}{n^2} = -13,6\frac{Z^2}{n^2}\unit{eV}`,
        corollaries: [
          {
            label: String.raw`Bán kính Bohr $a_0$, năng lượng cơ bản $E_0$ & vận tốc quỹ đạo $v_n$`,
            latex: String.raw`a_0 = \frac{4\pi\varepsilon_0\hbar^2}{m_e e^2} \approx 0,529\angstrom \quad ; \quad E_0 = \frac{m_e e^4}{32\pi^2\varepsilon_0^2\hbar^2} \approx 13,606\unit{eV} \quad ; \quad v_n = \frac{Z\alpha c}{n}`,
          },
          {
            label: String.raw`Tiên đề bức xạ – hấp thụ Bohr & Công thức Rydberg (có hiệu chỉnh khối lượng rút gọn $\mu$)`,
            latex: String.raw`\frac{hc}{\lambda} = E_n - E_m \quad ; \quad \frac{1}{\lambda} = R_M Z^2\left(\frac{1}{m^2} - \frac{1}{n^2}\right), \quad R_M = R_\infty\frac{M}{M + m_e}`,
          },
        ],
        variables: [
          { symbol: String.raw`n, m`, meaning: String.raw`Số lượng tử chính của trạng thái dừng ($n > m \ge 1$)`, unit: 'không thứ nguyên' },
          { symbol: String.raw`Z`, meaning: String.raw`Điện tích hạt nhân ($Z=1$ cho $\text{H}$, $Z=2$ cho $\text{He}^+$)`, unit: 'không thứ nguyên' },
          { symbol: String.raw`R_\infty`, meaning: String.raw`Hằng số Rydberg ($R_\infty = \frac{E_0}{hc} \approx 1,09737\times 10^7$)`, unit: 'm⁻¹' },
          { symbol: String.raw`\alpha`, meaning: String.raw`Hằng số cấu trúc tinh tế ($\alpha = \frac{e^2}{4\pi\varepsilon_0\hbar c} \approx \frac{1}{137,036}$)`, unit: 'không thứ nguyên' },
        ],
        applicableCondition: String.raw`Chính xác cho nguyên tử Hiđrô và ion 1 electron giống Hiđrô ($\text{He}^+, \text{Li}^{2+}$) trong giới hạn phi tương đối tính ($Z\alpha \ll 1$); không giải thích được cường độ vạch phổ hay nguyên tử nhiều electron.`,
      },
      {
        id: 'f-fe-1-2',
        name: 'Phổ vạch Hiđrô: Dãy Lyman, Balmer, Paschen & Số vạch tối đa',
        latex: String.raw`\frac{1}{\lambda_{\text{Lyman}}} = R_{\text{H}}\left(1 - \frac{1}{n^2}\right) \; (n \ge 2) \quad ; \quad \frac{1}{\lambda_{\text{Balmer}}} = R_{\text{H}}\left(\frac{1}{4} - \frac{1}{n^2}\right) \; (n \ge 3) \quad ; \quad \frac{1}{\lambda_{\text{Paschen}}} = R_{\text{H}}\left(\frac{1}{9} - \frac{1}{n^2}\right) \; (n \ge 4)`,
        corollaries: [
          {
            label: String.raw`Giới hạn ngắn nhất (ứng với $n \to \infty$), dài nhất ($n = m+1$) & số vạch tối đa từ mức $n$`,
            latex: String.raw`\lambda_{\min}^{(m)} = \frac{m^2}{R_{\text{H}}} \quad ; \quad \lambda_{\max}^{(m)} = \frac{m^2(m+1)^2}{(2m+1)R_{\text{H}}} \quad ; \quad N_{\max} = \frac{n(n - 1)}{2}`,
          },
          {
            label: String.raw`4 vạch khả kiến của dãy Balmer & quy tắc cộng tần số Ritz`,
            latex: String.raw`H_\alpha (3\to 2: 656,3\unit{nm}),\; H_\beta (4\to 2: 486,1\unit{nm}),\; H_\gamma (5\to 2: 434,0\unit{nm}),\; H_\delta (6\to 2: 410,2\unit{nm}) \quad ; \quad f_{nm} = f_{nk} + f_{km}`,
          },
        ],
        variables: [
          { symbol: String.raw`R_{\text{H}}`, meaning: String.raw`Hằng số Rydberg của Hiđrô ($1,09678\times 10^7$)`, unit: 'm⁻¹' },
          { symbol: String.raw`m`, meaning: String.raw`Mức cuối của dãy ($m=1$: Lyman UV; $m=2$: Balmer khả kiến/UV; $m=3$: Paschen IR)`, unit: 'số nguyên dương' },
        ],
        applicableCondition: String.raw`Áp dụng cho khí Hiđrô nguyên tử loãng (không có mở rộng áp suất hoặc từ trường mạnh). Các dãy hồng ngoại xa tiếp theo là Brackett ($m=4$) và Pfund ($m=5$).`,
      },
      {
        id: 'f-fe-1-3',
        name: 'Định luật Moseley cho Tia X đặc trưng & Giới hạn bước sóng ngắn Tia X hãm',
        latex: String.raw`\sqrt{f} = a(Z - \sigma) \quad ; \quad \frac{1}{\lambda_{K\alpha}} = R_\infty (Z - 1)^2\left(\frac{1}{1^2} - \frac{1}{2^2}\right) = \frac{3}{4} R_\infty (Z - 1)^2`,
        corollaries: [
          {
            label: String.raw`Phổ liên tục tia X hãm (định luật Duane–Hunt) & vạch $L_\alpha$`,
            latex: String.raw`\lambda_{\min} = \frac{hc}{e U_{AK}} \approx \frac{1,240\times 10^{-6}\unit{V\cdot m}}{U_{AK}} \quad ; \quad \frac{1}{\lambda_{L\alpha}} \approx R_\infty(Z - 7,4)^2\left(\frac{1}{2^2} - \frac{1}{3^2}\right)`,
          },
        ],
        variables: [
          { symbol: String.raw`Z`, meaning: 'Nguyên tử số của kim loại làm đối catốt (anốt)', unit: 'số nguyên dương' },
          { symbol: String.raw`\sigma`, meaning: String.raw`Hằng số chắn (shielding constant): $\sigma \approx 1$ cho dãy $K$, $\sigma \approx 7,4$ cho dãy $L$`, unit: 'không thứ nguyên' },
          { symbol: String.raw`U_{AK}`, meaning: 'Hiệu điện thế gia tốc giữa anốt và catốt trong ống tia X (Coolidge)', unit: 'V' },
        ],
        applicableCondition: String.raw`Vạch $K_\alpha$ chỉ xuất hiện khi năng lượng electron tới $e U_{AK}$ vượt quá thế kích thích lớp $K$ của đối catốt; công thức Moseley là xấp xỉ gần đúng tốt cho các nguyên tố trung bình và nặng.`,
      },
      {
        id: 'f-fe-1-4',
        name: 'Tương tác Spin–Quỹ đạo, Cấu trúc tinh tế & Hiệu ứng Zeeman',
        latex: String.raw`\hat{H}_{\text{SO}} = \frac{1}{2 m_e^2 c^2 r}\dv{V}{r}\,\vec{L}\cdot\vec{S} \quad ; \quad E_{nj} = E_n\left[1 + \frac{(Z\alpha)^2}{n^2}\left(\frac{n}{j + \frac{1}{2}} - \frac{3}{4}\right)\right]`,
        corollaries: [
          {
            label: String.raw`Giá trị riêng $\langle\vec{L}\cdot\vec{S}\rangle$ & Dịch chuyển cấu trúc tinh tế (Relativistic + SO + Darwin)`,
            latex: String.raw`\langle\vec{L}\cdot\vec{S}\rangle = \frac{\hbar^2}{2}\left[j(j+1) - \ell(\ell+1) - s(s+1)\right] \quad ; \quad \Delta E_{\text{fs}} = -\frac{E_n^2}{2 m_e c^2}\left(\frac{4n}{j + 1/2} - 3\right)`,
          },
          {
            label: String.raw`Hiệu ứng Zeeman bất thường (từ trường yếu) & Hệ số Landé $g_J$`,
            latex: String.raw`\Delta E_Z = g_J m_j \mu_B B \quad ; \quad g_J = 1 + \frac{J(J+1) + S(S+1) - L(L+1)}{2J(J+1)}`,
          },
        ],
        variables: [
          { symbol: String.raw`j, \ell, s`, meaning: String.raw`Số lượng tử mômen động lượng toàn phần ($j = \ell \pm \frac{1}{2}$), quỹ đạo và spin ($s=\frac{1}{2}$)`, unit: 'không thứ nguyên' },
          { symbol: String.raw`\mu_B`, meaning: String.raw`Manhêtôn Bohr ($\mu_B = \frac{e\hbar}{2m_e} \approx 9,274\times 10^{-24}$)`, unit: 'J/T' },
          { symbol: String.raw`g_J`, meaning: 'Hệ số Landé đặc trưng cho tỉ số từ–cơ của trạng thái toàn phần $J$', unit: 'không thứ nguyên' },
        ],
        applicableCondition: String.raw`Công thức $E_{nj}$ chính xác đến bậc $(Z\alpha)^2$ cho nguyên tử giống Hiđrô (khớp nghiệm chính xác của phương trình Dirac; bỏ qua dịch chuyển Lamb QED và cấu trúc siêu tinh tế do spin hạt nhân). Công thức Zeeman áp dụng khi năng lượng từ nhỏ hơn nhiều tách spin–quỹ đạo ($\mu_B B \ll \Delta E_{\text{SO}}$).`,
      },
      {
        id: 'f-fe-1-5',
        name: 'Phổ quay & Phổ dao động – quay của Phân tử hai nguyên tử',
        latex: String.raw`E_J = \frac{\hbar^2}{2I} J(J+1) = B\,J(J+1) \quad ; \quad E_v = \left(v + \frac{1}{2}\right)\hbar\omega_0 - x_e\left(v + \frac{1}{2}\right)^2\hbar\omega_0`,
        corollaries: [
          {
            label: String.raw`Mômen quán tính rút gọn $I$, khoảng cách vạch phổ quay ($\Delta J = \pm 1$) & tần số dao động $\omega_0$`,
            latex: String.raw`I = \mu r_0^2 = \frac{m_1 m_2}{m_1 + m_2} r_0^2 \quad ; \quad \Delta E_{J\to J+1} = 2B(J+1) \quad ; \quad \omega_0 = \sqrt{\frac{k}{\mu}}`,
          },
          {
            label: String.raw`Phổ dao động–quay ($\Delta v = +1, \Delta J = \pm 1$): Nhánh $R$ và nhánh $P$`,
            latex: String.raw`\hbar\omega_R(J) = \hbar\omega_0 + 2B(J + 1) \; (J = 0,1,2,\dots) \quad ; \quad \hbar\omega_P(J) = \hbar\omega_0 - 2B J \; (J = 1,2,3,\dots)`,
          },
        ],
        variables: [
          { symbol: String.raw`B = \frac{\hbar^2}{2I}`, meaning: String.raw`Hằng số quay phân tử (thường biểu diễn theo số sóng $\tilde{B} = \frac{h}{8\pi^2 c I}$)`, unit: 'J (hoặc cm⁻¹)' },
          { symbol: String.raw`J, v`, meaning: String.raw`Số lượng tử quay ($J = 0,1,2,\dots$) và dao động ($v = 0,1,2,\dots$)`, unit: 'không thứ nguyên' },
          { symbol: String.raw`x_e`, meaning: 'Hệ số phi điều hòa (thế Morse), làm các mức dao động sát nhau hơn ở $v$ cao', unit: 'không thứ nguyên' },
        ],
        applicableCondition: String.raw`Mô hình vật quay cứng – dao động tử điều hòa đúng cho các mức năng lượng thấp ($J, v$ nhỏ); phân tử phải có mômen lưỡng cực điện vĩnh cửu (phân tử dị hạch như $\text{HCl}, \text{CO}$) mới có phổ hấp thụ quay và dao động hồng ngoại hoạt động.`,
      },
    ],
    applicableConditions: [
      String.raw`Mẫu Bohr là bước cầu nối bán cổ điển; để tính xác suất chuyển dời, quy tắc chọn lọc ($\Delta\ell = \pm 1, \Delta m_\ell = 0, \pm 1$) và nguyên tử nhiều electron cần dùng phương trình Schrödinger và xấp xỉ Hartree–Fock.`,
      String.raw`Phân tử đồng hạch đối xứng ($\text{H}_2, \text{N}_2, \text{O}_2$) không có mômen lưỡng cực điện nên không cho phổ quay/dao động hồng ngoại thuần túy mà phải khảo sát bằng phổ tán xạ Raman.`,
    ],
    pitfalls: [
      String.raw`Nhầm lẫn số vạch tối đa khi 1 nguyên tử chuyển về cơ bản (tối đa $n - 1$ photon nối tiếp) với một đám đông rất nhiều nguyên tử ở mức $n$ (tối đa $\frac{n(n-1)}{2}$ vạch quang phổ khác nhau).`,
      String.raw`Trong công thức Moseley cho vạch $K_\alpha$, dùng $(Z - 1)^2$ chứ không phải $Z^2$ vì electron còn lại ở lớp $K$ chắn bớt 1 đơn vị điện tích hạt nhân.`,
    ],
    examples: [
      {
        id: 'ex-fe-1-1',
        title: 'Xác định nguyên tố từ bước sóng tia X đặc trưng Kα bằng định luật Moseley',
        problem: String.raw`Một ống tia X phát ra vạch đặc trưng $K_\alpha$ có bước sóng $\lambda_{K\alpha} = 1,54\angstrom$. Dùng định luật Moseley với $R_\infty = 1,097\times 10^7\unit{m^{-1}}$, xác định nguyên tử số $Z$ của kim loại làm đối catốt.`,
        solution: String.raw`Áp dụng định luật Moseley cho vạch $K_\alpha$:
$$\frac{1}{\lambda_{K\alpha}} = \frac{3}{4} R_\infty (Z - 1)^2 \Rightarrow (Z - 1)^2 = \frac{4}{3 R_\infty \lambda_{K\alpha}}.$$
Thay số ($\lambda_{K\alpha} = 1,54\times 10^{-10}\unit{m}$):
$$(Z - 1)^2 = \frac{4}{3 \times 1,097\times 10^7 \times 1,54\times 10^{-10}} \approx 789,2 \Rightarrow Z - 1 \approx 28,09 \Rightarrow Z = 29\ (\text{Đồng — Cu}).$$`,
        answer: String.raw`$Z = 29\ (\text{Cu})$`,
      },
    ],
    relatedTopic: 'Quang học & Lượng tử',
    tags: ['bohr', 'rydberg', 'lyman', 'balmer', 'paschen', 'moseley', 'tia x', 'spin quỹ đạo', 'cấu trúc tinh tế', 'phổ quay', 'phổ dao động'],
  },

  // =========================================================================
  // NHÓM 1B (DOMAIN 9): VẬT LÍ VẬT CHẤT NGƯNG TỤ & CHẤT RẮN
  // =========================================================================
  {
    id: 'enc-fe-2-vat-chat-ngung-tu',
    grade: 12,
    domainId: 'condensed-matter',
    level: 'modern',
    chapterId: 'enc-fe-c2',
    chapterTitle: 'Chất rắn & Vật chất ngưng tụ · Mạng tinh thể, Vùng năng lượng, Bán dẫn & Siêu dẫn',
    title: 'Vật lí Chất rắn: Bravais–Bragg, Bloch–Kronig–Penney, Drude–Sommerfeld, Hall, Bán dẫn, Phonon, Siêu dẫn & Từ tính',
    summary: String.raw`Bộ từ điển đầy đủ Vật lí Vật chất ngưng tụ & Chất rắn: mạng tinh thể Bravais và mạng đảo, nhiễu xạ Bragg, định lí Bloch và mô hình Kronig–Penney, khí electron tự do Drude–Sommerfeld, năng lượng và nhiệt độ Fermi, hiệu ứng Hall, bán dẫn ($np = n_i^2$, Shockley), phonon, siêu dẫn (London, BCS, Josephson AC/DC) và từ tính Curie–Weiss.`,
    keyPoints: [
      String.raw`Tinh thể tuần hoàn được mô tả song song trong không gian thực (mạng Bravais $\vec{R}$) và không gian sóng (mạng đảo $\vec{G}$ thỏa $\vec{a}_i\cdot\vec{b}_j = 2\pi\delta_{ij}$); nhiễu xạ tia X xảy ra khi thỏa định luật Bragg $2d\sin\theta = n\lambda \iff \Delta\vec{k} = \vec{G}$.`,
      String.raw`Định lí Bloch và mô hình Kronig–Penney chứng minh sự xuất hiện của các vùng năng lượng cho phép và vùng cấm $E_g$ — cơ sở phân loại kim loại, bán dẫn và điện môi.`,
      String.raw`Trong bán dẫn ở cân bằng nhiệt, tích nồng độ electron và lỗ trống luôn không đổi theo định luật tác dụng khối lượng $n p = n_i^2$ bất kể pha tạp loại $n$ hay loại $p$.`,
      String.raw`Trạng thái siêu dẫn là pha lượng tử vĩ mô của các cặp Cooper với hàm sóng kết hợp, biểu hiện qua điện trở bằng $0$, hiệu ứng Meissner (độ sâu London $\lambda_L$), khe năng lượng BCS $2\Delta(0) \approx 3,52 k_B T_c$ và hiệu ứng đường hầm Josephson AC/DC.`,
    ],
    formulas: [
      {
        id: 'f-fe-2-1',
        name: 'Mạng Bravais, Mạng đảo & Định luật Nhiễu xạ Bragg',
        latex: String.raw`\vec{a}_i\cdot\vec{b}_j = 2\pi\delta_{ij} \quad ; \quad 2 d_{hkl}\sin\theta = n\lambda \iff \Delta\vec{k} = \vec{G}_{hkl}`,
        corollaries: [
          {
            label: String.raw`Vectơ cơ sở mạng đảo $\vec{b}_1, \vec{b}_2, \vec{b}_3$ & khoảng cách mặt phẳng tinh thể lập phương $(hkl)$`,
            latex: String.raw`\vec{b}_1 = \frac{2\pi(\vec{a}_2\times\vec{a}_3)}{\vec{a}_1\cdot(\vec{a}_2\times\vec{a}_3)}, \quad (\text{hoán vị vòng}) \quad ; \quad d_{hkl} = \frac{a}{\sqrt{h^2 + k^2 + l^2}} = \frac{2\pi}{|\vec{G}_{hkl}|}`,
          },
        ],
        variables: [
          { symbol: String.raw`\vec{a}_i, \vec{b}_j`, meaning: 'Các vectơ cơ sở của mạng trực tiếp (Bravais) và mạng đảo', unit: 'm ; m⁻¹' },
          { symbol: String.raw`d_{hkl}`, meaning: 'Khoảng cách giữa hai mặt phẳng mạng song song kề nhau có chỉ số Miller $(hkl)$', unit: 'm' },
          { symbol: String.raw`\theta`, meaning: 'Góc trượt (góc Bragg) giữa chùm tia X tới và mặt phẳng tinh thể', unit: 'rad (°)' },
        ],
        applicableCondition: String.raw`Áp dụng cho tán xạ đàn hồi tia X, neutron hoặc electron trên tinh thể đơn/đa tinh thể có bước sóng $\lambda \le 2d_{hkl}$.`,
      },
      {
        id: 'f-fe-2-2',
        name: 'Định lí Bloch & Mô hình vùng năng lượng Kronig–Penney',
        latex: String.raw`\psi_{n\vec{k}}(\vec{r}) = e^{i\vec{k}\cdot\vec{r}}\,u_{n\vec{k}}(\vec{r}), \quad u_{n\vec{k}}(\vec{r}+\vec{R}) = u_{n\vec{k}}(\vec{r}) \quad ; \quad P\frac{\sin(\alpha a)}{\alpha a} + \cos(\alpha a) = \cos(k a)`,
        corollaries: [
          {
            label: String.raw`Tham số rào thế $P$, vận tốc nhóm & khối lượng hiệu dụng $m^*$ của electron trong vùng năng lượng`,
            latex: String.raw`P = \frac{m_e U_0 b a}{\hbar^2}, \quad \alpha = \frac{\sqrt{2m_e E}}{\hbar} \quad ; \quad v_g = \frac{1}{\hbar}\dv{E}{k} \quad ; \quad \frac{1}{m^*} = \frac{1}{\hbar^2}\frac{\mathrm{d}^2 E}{\mathrm{d}k^2}`,
          },
        ],
        variables: [
          { symbol: String.raw`\vec{k}`, meaning: 'Vectơ sóng tinh thể (nằm trong vùng Brillouin thứ nhất)', unit: 'm⁻¹' },
          { symbol: String.raw`u_{n\vec{k}}(\vec{r})`, meaning: String.raw`Hàm biên độ tuần hoàn theo chu kì mạng tinh thể $\vec{R}$`, unit: 'm⁻³/²' },
          { symbol: String.raw`m^*`, meaning: 'Khối lượng hiệu dụng (có thể âm gần đỉnh vùng hóa trị, tương đương lỗ trống)', unit: 'kg' },
        ],
        applicableCondition: String.raw`Định lí Bloch đúng cho electron độc lập trong thế tinh thể tuần hoàn lí tưởng (không sai hỏng). Phương trình Kronig–Penney dạng trên xét thế rào delta tuần hoàn chu kì $a$; các miền giá trị làm vế trái vượt quá $[-1, 1]$ tạo thành vùng cấm năng lượng.`,
      },
      {
        id: 'f-fe-2-3',
        name: 'Mô hình Electron tự do Drude & Sommerfeld — Năng lượng & Nhiệt độ Fermi',
        latex: String.raw`\sigma = \frac{n e^2 \tau}{m_e} = n e \mu_e \quad ; \quad E_F = \frac{\hbar^2}{2 m_e}(3\pi^2 n)^{2/3} \quad ; \quad T_F = \frac{E_F}{k_B}`,
        corollaries: [
          {
            label: String.raw`Vectơ sóng Fermi $k_F$, mật độ trạng thái $g(E)$ (3D) & nhiệt dung electron Sommerfeld`,
            latex: String.raw`k_F = (3\pi^2 n)^{1/3} \quad ; \quad g(E) = \frac{1}{2\pi^2}\left(\frac{2 m_e}{\hbar^2}\right)^{3/2}\sqrt{E} \quad ; \quad C_V^{\text{el}} = \frac{\pi^2}{2} n k_B \frac{T}{T_F}`,
          },
          {
            label: String.raw`Định luật Wiedemann–Franz (liên hệ độ dẫn nhiệt $\kappa$ và độ dẫn điện $\sigma$ của kim loại)`,
            latex: String.raw`\frac{\kappa}{\sigma T} = L = \frac{\pi^2}{3}\left(\frac{k_B}{e}\right)^2 \approx 2,44\times 10^{-8}\unit{W\cdot\Omega/K^2}`,
          },
        ],
        variables: [
          { symbol: String.raw`n, \tau`, meaning: 'Mật độ electron tự do và thời gian hồi phục (giữa hai va chạm trung bình)', unit: 'm⁻³ ; s' },
          { symbol: String.raw`E_F, T_F`, meaning: String.raw`Năng lượng Fermi (kim loại cỡ $2\text{–}12\unit{eV}$) và nhiệt độ Fermi ($10^4\text{–}10^5\unit{K}$)`, unit: 'J (eV) ; K' },
        ],
        applicableCondition: String.raw`Mô hình khí electron tự do áp dụng tốt cho kim loại kiềm và kim loại quý ở $T \ll T_F$ (khí Fermi suy biến mạnh), bỏ qua tương tác electron–electron trực tiếp.`,
      },
      {
        id: 'f-fe-2-4',
        name: 'Hiệu ứng Hall Cổ điển & Hiệu ứng Hall Lượng tử',
        latex: String.raw`U_H = R_H \frac{I B}{d} \quad ; \quad R_H = \frac{1}{n q} = \pm\frac{1}{n e} \quad ; \quad \tan\theta_H = \mu B`,
        corollaries: [
          {
            label: String.raw`Điện trường Hall $E_H$ & Hiệu ứng Hall lượng tử nguyên (2D ở từ trường mạnh, $T$ rất thấp)`,
            latex: String.raw`E_H = v_d B = R_H J B \quad ; \quad \rho_{xy} = \frac{h}{\nu e^2} = \frac{R_K}{\nu} \quad \left(R_K = \frac{h}{e^2} \approx 25\,812,8\unit{\Omega}\right)`,
          },
        ],
        variables: [
          { symbol: String.raw`U_H, R_H`, meaning: 'Hiệu điện thế Hall ngang và hệ số Hall (âm nếu hạt tải là electron, dương nếu là lỗ trống)', unit: 'V ; m³/C' },
          { symbol: String.raw`d`, meaning: String.raw`Bề dày tấm dẫn dọc theo phương từ trường $\vec{B}$`, unit: 'm' },
          { symbol: String.raw`\nu`, meaning: 'Hệ số lấp đầy mức Landau (số nguyên trong QHE nguyên, phân số trong QHE phân số)', unit: 'không thứ nguyên' },
        ],
        applicableCondition: String.raw`Công thức Hall 1 loại hạt tải đúng cho kim loại đơn giản hoặc bán dẫn pha tạp mạnh (loại $n$ hoặc $p$ chiếm ưu thế); khi cả electron và lỗ trống cùng đóng góp cần dùng công thức hai dải $R_H = \frac{p\mu_p^2 - n\mu_n^2}{e(p\mu_p + n\mu_n)^2}$.`,
      },
      {
        id: 'f-fe-2-5',
        name: 'Bán dẫn: Định luật tác dụng khối lượng & Phương trình Điốt Shockley',
        latex: String.raw`n \cdot p = n_i^2 = N_c N_v \exp\left(-\frac{E_g}{k_B T}\right) \quad ; \quad I = I_s\left[\exp\left(\frac{e U}{\eta k_B T}\right) - 1\right]`,
        corollaries: [
          {
            label: String.raw`Độ dẫn điện bán dẫn $\sigma$, điện thế tiếp xúc $V_{\text{bi}}$ & bước sóng giới hạn quang dẫn`,
            latex: String.raw`\sigma = e(n\mu_n + p\mu_p) \quad ; \quad V_{\text{bi}} = \frac{k_B T}{e}\ln\left(\frac{N_A N_D}{n_i^2}\right) \quad ; \quad \lambda_0 = \frac{hc}{E_g}`,
          },
        ],
        variables: [
          { symbol: String.raw`n, p, n_i`, meaning: 'Nồng độ electron dẫn, lỗ trống và hạt tải nội tại cân bằng nhiệt', unit: 'm⁻³' },
          { symbol: String.raw`E_g`, meaning: String.raw`Độ rộng vùng cấm ($\text{Si}: 1,12\unit{eV}$; $\text{Ge}: 0,67\unit{eV}$; $\text{GaAs}: 1,42\unit{eV}$ ở $300\unit{K}$)`, unit: 'eV hoặc J' },
          { symbol: String.raw`I_s, \eta`, meaning: String.raw`Dòng bão hòa ngược và hệ số lí tưởng ($\eta \in [1, 2]$)`, unit: 'A ; không thứ nguyên' },
        ],
        applicableCondition: String.raw`Định luật tác dụng khối lượng đúng cho bán dẫn không suy biến ở trạng thái cân bằng nhiệt (xấp xỉ thống kê Boltzmann cho đuôi phân bố Fermi–Dirac). Phương trình Shockley bỏ qua điện trở nối tiếp và đánh thủng ngược Zener/thác lũ.`,
      },
      {
        id: 'f-fe-2-6',
        name: 'Dao động mạng tinh thể & Năng lượng Phonon',
        latex: String.raw`E_{\vec{q}, s} = \left(n_{\vec{q}, s} + \frac{1}{2}\right)\hbar\omega_s(\vec{q}) \quad ; \quad \omega(q) = 2\sqrt{\frac{K}{M}}\left|\sin\left(\frac{q a}{2}\right)\right|`,
        corollaries: [
          {
            label: String.raw`Số phonon trung bình Bose–Einstein & giới hạn sóng dài âm học ($q a \ll 1$)`,
            latex: String.raw`\langle n_{\vec{q}, s}\rangle = \frac{1}{\exp\left(\frac{\hbar\omega_s(\vec{q})}{k_B T}\right) - 1} \quad ; \quad \omega(q) \approx v_s |q|, \quad v_s = a\sqrt{\frac{K}{M}}`,
          },
        ],
        variables: [
          { symbol: String.raw`\vec{q}`, meaning: String.raw`Vectơ sóng của chuẩn hạt phonon (chuẩn động lượng $\hbar\vec{q}$)`, unit: 'm⁻¹' },
          { symbol: String.raw`K, M, a`, meaning: 'Độ cứng liên kết giữa nguyên tử lân cận, khối lượng nguyên tử và hằng số mạng', unit: 'N/m ; kg ; m' },
        ],
        applicableCondition: String.raw`Xấp xỉ điều hòa (biên độ dao động nguyên tử nhỏ hơn nhiều hằng số mạng $a$); hệ thức tán sắc sin đúng cho chuỗi 1D đơn nguyên tử tương tác lân cận gần nhất (mạng 2 nguyên tử khác nhau tách thành nhánh âm thanh và nhánh quang học).`,
      },
      {
        id: 'f-fe-2-7',
        name: 'Siêu dẫn: Phương trình London, Khe năng lượng BCS & Hiệu ứng Josephson AC/DC',
        latex: String.raw`\nabla^2\vec{B} = \frac{1}{\lambda_L^2}\vec{B}, \quad \lambda_L = \sqrt{\frac{m_e}{\mu_0 n_s e^2}} \quad ; \quad 2\Delta(0) \approx 3,52\,k_B T_c \quad ; \quad I = I_c\sin\varphi, \quad \dv{\varphi}{t} = \frac{2e V}{\hbar}`,
        corollaries: [
          {
            label: String.raw`Suy giảm từ trường Meissner, Lượng tử từ thông $\Phi_0$ & Tần số Josephson AC`,
            latex: String.raw`B(x) = B_0 e^{-x/\lambda_L} \quad ; \quad \Phi_0 = \frac{h}{2e} \approx 2,0678\times 10^{-15}\unit{Wb} \quad ; \quad f_J = \frac{2e}{h}V = \frac{V}{\Phi_0} \approx 483,6\unit{MHz/\mu V}`,
          },
          {
            label: String.raw`Nhiệt độ tới hạn BCS & Từ trường tới hạn $B_c(T)$`,
            latex: String.raw`k_B T_c \approx 1,13\,\hbar\omega_D \exp\left(-\frac{1}{N(0)V_0}\right) \quad ; \quad B_c(T) \approx B_c(0)\left[1 - \left(\frac{T}{T_c}\right)^2\right]`,
          },
        ],
        variables: [
          { symbol: String.raw`\lambda_L`, meaning: String.raw`Độ sâu xuyên thấu từ trường London (cỡ $10\text{–}100\unit{nm}$)`, unit: 'm' },
          { symbol: String.raw`2\Delta(0)`, meaning: String.raw`Khe năng lượng phá vỡ một cặp Cooper tại $T = 0\unit{K}$`, unit: 'J hoặc eV' },
          { symbol: String.raw`\varphi, I_c`, meaning: 'Độ lệch pha lượng tử giữa hai miền siêu dẫn và dòng tới hạn tiếp xúc Josephson', unit: 'rad ; A' },
        ],
        applicableCondition: String.raw`Lí thuyết BCS khớp chặt với siêu dẫn liên kết yếu loại I và nhiều siêu dẫn loại II cổ điển; tiếp xúc Josephson yêu cầu lớp cách điện (hoặc liên kết yếu) đủ mỏng cỡ $1\text{–}2\unit{nm}$ để cặp Cooper xuyên hầm.`,
      },
      {
        id: 'f-fe-2-8',
        name: 'Từ tính Chất rắn: Định luật Curie & Định luật Curie–Weiss',
        latex: String.raw`\chi_{\text{thuận từ}} = \frac{C}{T} \quad ; \quad \chi_{\text{sắt từ}} = \frac{C}{T - T_C} \; (T > T_C) \quad ; \quad \chi_{\text{phản sắt từ}} = \frac{C}{T + \theta_N} \; (T > T_N)`,
        corollaries: [
          {
            label: String.raw`Hằng số Curie lượng tử $C$ & Từ độ bão hòa (hàm Brillouin ở giới hạn từ trường yếu $\mu_B B \ll k_B T$)`,
            latex: String.raw`C = \frac{\mu_0 n g_J^2 \mu_B^2 J(J+1)}{3 k_B} \quad ; \quad M = \chi H \quad ; \quad \vec{B} = \mu_0(1 + \chi)\vec{H}`,
          },
        ],
        variables: [
          { symbol: String.raw`\chi`, meaning: 'Độ cảm từ (magnetic susceptibility)', unit: 'không thứ nguyên' },
          { symbol: String.raw`C`, meaning: 'Hằng số Curie phụ thuộc mật độ ion từ $n$ và mômen từ hiệu dụng', unit: 'K' },
          { symbol: String.raw`T_C, T_N`, meaning: 'Nhiệt độ Curie (mất tính sắt từ) và nhiệt độ Néel (chuyển pha phản sắt từ)', unit: 'K' },
        ],
        applicableCondition: String.raw`Định luật Curie đúng cho chất thuận từ lí tưởng ở từ trường yếu và nhiệt độ không quá thấp ($g_J \mu_B B \ll k_B T$). Định luật Curie–Weiss đúng trong pha thuận từ phía trên nhiệt độ chuyển pha ($T > T_C$ hoặc $T > T_N$) theo lí thuyết trường trung bình.`,
      },
    ],
    applicableConditions: [
      String.raw`Mô hình vùng năng lượng một electron giả thiết tương tác electron–electron yếu; với vật liệu tương quan mạnh (chất cách điện Mott, siêu dẫn cuprates nhiệt độ cao) cần mô hình Hubbard.`,
      String.raw`Vật liệu topo (Topological Insulators, Graphene) có phương trình tán sắc tuyến tính Dirac $E(\vec{k}) = \pm\hbar v_F |\vec{k}|$ thay cho dạng parabol cổ điển.`,
    ],
    pitfalls: [
      String.raw`Trong định luật Bragg $2d\sin\theta = n\lambda$, góc $\theta$ là góc hợp bởi tia X và MẶT PHẲNG TINH THỂ (góc trượt), KHÔNG phải góc tới hợp với pháp tuyến như trong quang hình học.`,
      String.raw`Điện trở suất của bán dẫn tinh khiết giảm mạnh theo hàm mũ khi nhiệt độ tăng (ngược với kim loại tăng tuyến tính do tán xạ phonon).`,
    ],
    examples: [
      {
        id: 'ex-fe-2-1',
        title: 'Nồng độ hạt tải thiểu số trong Silicon pha tạp và Tần số Josephson AC',
        problem: String.raw`Một mẫu Silicon ở $300\unit{K}$ có nồng độ hạt tải nội $n_i = 1,5\times 10^{16}\unit{m^{-3}}$ được pha tạp donor nồng độ $N_D = 3,0\times 10^{22}\unit{m^{-3}}$ (ion hóa hoàn toàn). Tính nồng độ lỗ trống $p$ ở trạng thái cân bằng nhiệt.`,
        solution: String.raw`Vì $N_D \gg n_i$, nồng độ electron tự do xấp xỉ $n \approx N_D = 3,0\times 10^{22}\unit{m^{-3}}$.
Áp dụng định luật tác dụng khối lượng $n \cdot p = n_i^2$:
$$p = \frac{n_i^2}{n} = \frac{(1,5\times 10^{16})^2}{3,0\times 10^{22}} = \frac{2,25\times 10^{32}}{3,0\times 10^{22}} = 7,5\times 10^{9}\unit{m^{-3}}.$$`,
        answer: String.raw`$p = 7,5\times 10^9\unit{m^{-3}}$`,
      },
    ],
    relatedTopic: 'Điện từ học',
    tags: ['bravais', 'mạng đảo', 'bragg', 'bloch', 'kronig-penney', 'drude', 'sommerfeld', 'fermi', 'hall', 'bán dẫn', 'shockley', 'phonon', 'london', 'bcs', 'josephson', 'curie-weiss'],
  },

  // =========================================================================
  // NHÓM 2 (DOMAIN 11): VẬT LÍ THIÊN VĂN & VŨ TRỤ HỌC
  // =========================================================================
  {
    id: 'enc-fe-3-thien-van-vu-tru',
    grade: 12,
    domainId: 'astrophysics-cosmology',
    level: 'modern',
    chapterId: 'enc-fe-c3',
    chapterTitle: 'Thiên văn & Vũ trụ học · Tiến hóa Sao, Lỗ đen & Mô hình Big Bang ΛCDM',
    title: 'Vật lí Thiên văn & Vũ trụ học: Pogson, Jeans–Eddington–Chandrasekhar, Hawking, Hubble, FLRW, Friedmann & CMB',
    summary: String.raw`Hệ thống toàn diện công thức Vật lí Thiên văn và Vũ trụ học hiện đại: độ sáng và thông lượng sao, cấp sao Pogson và khoảng cách parsec, các giới hạn vật lí sao (khối lượng Jeans, độ sáng Eddington, giới hạn Chandrasekhar), nhiệt động học lỗ đen (nhiệt độ Hawking, entropy Bekenstein–Hawking), định luật Hubble–Lemaître, dịch chuyển đỏ $z$, metric FLRW, hai phương trình Friedmann, mật độ tới hạn $\rho_c$, tham số mật độ $\Omega_m, \Omega_r, \Omega_\Lambda$ và bức xạ nền vũ trụ CMB.`,
    keyPoints: [
      String.raw`Ngôi sao phát bức xạ gần giống vật đen tuyệt đối với độ sáng $L = 4\pi R^2\sigma T^4$; thang cấp sao Pogson là thang logarit ngược (cấp sao càng nhỏ thì sao càng sáng, chênh lệch $5$ cấp ứng với tỉ số thông lượng đúng bằng $100$).`,
      String.raw`Vòng đời sao bị chi phối bởi 3 thang vật lí nền tảng: khối lượng Jeans (khởi phát sụp đổ tạo sao), độ sáng Eddington (trần bức xạ ổn định) và giới hạn Chandrasekhar $1,44\,M_\odot$ (ranh giới sao lùn trắng – siêu tân tinh/sao neutron/lỗ đen).`,
      String.raw`Lỗ đen có nhiệt độ bức xạ lượng tử Hawking $T_H \propto 1/M$ và entropy Bekenstein–Hawking tỉ lệ với diện tích chân trời sự kiện $A$ chứ không phải thể tích (gợi ý nguyên lí toàn ảnh).`,
      String.raw`Vũ trụ đồng nhất, đẳng hướng trên quy mô lớn được mô tả bởi metric FLRW và 2 phương trình Friedmann; mô hình chuẩn $\Lambda\text{CDM}$ phẳng có $\Omega_m \approx 0,315$, $\Omega_\Lambda \approx 0,685$, $\Omega_r \approx 9\times 10^{-5}$ và bức xạ nền CMB ở $T_0 \approx 2,7255\unit{K}$.`,
    ],
    formulas: [
      {
        id: 'f-fe-3-1',
        name: 'Độ sáng toàn phần, Thông lượng bức xạ & Khoảng cách Parsec',
        latex: String.raw`L = 4\pi R^2 \sigma T_{\text{eff}}^4 \quad ; \quad F = \frac{L}{4\pi d^2} \quad ; \quad d(\text{pc}) = \frac{1}{p('')}`,
        corollaries: [
          {
            label: String.raw`Định luật Wien cho màu sắc sao & các đơn vị khoảng cách thiên văn`,
            latex: String.raw`\lambda_{\max} T_{\text{eff}} = b \approx 2,898\times 10^{-3}\unit{m\cdot K} \quad ; \quad 1\unit{pc} = \frac{1\unit{AU}}{1''} \approx 3,0857\times 10^{16}\unit{m} \approx 3,2616\unit{ly}`,
          },
        ],
        variables: [
          { symbol: String.raw`L, F`, meaning: String.raw`Độ sáng (công suất bức xạ toàn phần, $L_\odot \approx 3,828\times 10^{26}\unit{W}$) và thông lượng thu được`, unit: 'W ; W/m²' },
          { symbol: String.raw`p('')`, meaning: 'Góc thị sai hằng năm tính theo giây cung (arcsecond)', unit: 'giây cung (")' },
          { symbol: String.raw`\sigma`, meaning: String.raw`Hằng số Stefan–Boltzmann ($5,6704\times 10^{-8}$)`, unit: 'W/(m²·K⁴)' },
        ],
        applicableCondition: String.raw`Thông lượng $F = L/(4\pi d^2)$ giả thiết bức xạ đẳng hướng và không bị hấp thụ bởi bụi liên sao (nếu có bụi phải nhân thêm $10^{-0,4 A_\lambda}$); công thức thị sai $d = 1/p$ đúng cho góc rất nhỏ ($p \ll 1\unit{rad}$).`,
      },
      {
        id: 'f-fe-3-2',
        name: 'Công thức Cấp sao Pogson & Môđun khoảng cách (m − M)',
        latex: String.raw`m_1 - m_2 = -2,5\log_{10}\left(\frac{F_1}{F_2}\right) \quad ; \quad m - M = 5\log_{10}\left(\frac{d}{10\unit{pc}}\right) = 5\log_{10} d_{\text{pc}} - 5`,
        corollaries: [
          {
            label: String.raw`Liên hệ cấp sao tuyệt đối $M$ với độ sáng $L$ & Môđun khoảng cách có tính suy giảm bụi $A$`,
            latex: String.raw`M - M_\odot = -2,5\log_{10}\left(\frac{L}{L_\odot}\right) \quad ; \quad m - M = 5\log_{10} d_{\text{pc}} - 5 + A_\lambda`,
          },
        ],
        variables: [
          { symbol: String.raw`m, M`, meaning: String.raw`Cấp sao biểu kiến (quan sát từ Trái Đất) và cấp sao tuyệt đối (đặt ở khoảng cách chuẩn $10\unit{pc}$)`, unit: 'mag (không thứ nguyên)' },
          { symbol: String.raw`A_\lambda`, meaning: 'Độ suy giảm cấp sao do hấp thụ và tán xạ bởi bụi giữa các vì sao', unit: 'mag' },
        ],
        applicableCondition: String.raw`Áp dụng trong cùng một dải bước sóng lọc sáng (hoặc toàn phổ bolometric); với thiên hà ở dịch chuyển đỏ lớn phải dùng khoảng cách độ sáng $d_L$ và hiệu chỉnh phổ $K$-correction.`,
      },
      {
        id: 'f-fe-3-3',
        name: 'Khối lượng Jeans, Độ sáng Eddington & Giới hạn Chandrasekhar',
        latex: String.raw`M_J = \left(\frac{5 k_B T}{G \mu m_H}\right)^{3/2}\left(\frac{3}{4\pi\rho}\right)^{1/2} \quad ; \quad L_{\text{Edd}} = \frac{4\pi G M m_p c}{\sigma_T} \quad ; \quad M_{\text{Ch}} \approx 1,44\,M_\odot`,
        corollaries: [
          {
            label: String.raw`Bán kính Jeans $R_J$ & Biểu thức bậc độ lớn của giới hạn Chandrasekhar (áp suất suy biến tương đối tính)`,
            latex: String.raw`R_J = \sqrt{\frac{15 k_B T}{4\pi G \mu m_H \rho}} \quad ; \quad M_{\text{Ch}} = \frac{\omega_3^0\sqrt{3\pi}}{2}\left(\frac{\hbar c}{G}\right)^{3/2}\frac{1}{(\mu_e m_p)^2} \approx \frac{5,83}{\mu_e^2}\,M_\odot`,
          },
        ],
        variables: [
          { symbol: String.raw`\mu, \mu_e`, meaning: String.raw`Khối lượng phân tử trung bình của đám mây khí và số nucleon trên mỗi electron ($\mu_e \approx 2$ cho $\text{C/O/He}$)`, unit: 'không thứ nguyên' },
          { symbol: String.raw`\sigma_T`, meaning: String.raw`Tiết diện tán xạ Thomson của electron ($\sigma_T = \frac{8\pi}{3}r_e^2 \approx 6,652\times 10^{-29}$)`, unit: 'm²' },
          { symbol: String.raw`M_\odot`, meaning: String.raw`Khối lượng Mặt Trời ($1,9885\times 10^{30}$)`, unit: 'kg' },
        ],
        applicableCondition: String.raw`Khối lượng Jeans bỏ qua từ trường và chuyển động quay đám mây khí; độ sáng Eddington giả thiết đối xứng cầu và khí Hiđrô ion hóa hoàn toàn; giới hạn Chandrasekhar áp dụng cho sao lùn trắng không quay ($\mu_e = 2 \Rightarrow M_{\text{Ch}} \approx 1,44\,M_\odot$).`,
      },
      {
        id: 'f-fe-3-4',
        name: 'Nhiệt độ bức xạ Hawking & Entropy Lỗ đen Bekenstein–Hawking',
        latex: String.raw`T_H = \frac{\hbar c^3}{8\pi G M k_B} \quad ; \quad S_{\text{BH}} = \frac{k_B c^3 A}{4 G \hbar} = \frac{k_B A}{4 \ell_P^2}`,
        corollaries: [
          {
            label: String.raw`Diện tích chân trời sự kiện Schwarzschild $A$, chiều dài Planck $\ell_P$ & thời gian bay hơi Hawking`,
            latex: String.raw`A = 4\pi r_s^2 = \frac{16\pi G^2 M^2}{c^4} \quad ; \quad \ell_P = \sqrt{\frac{\hbar G}{c^3}} \approx 1,616\times 10^{-35}\unit{m} \quad ; \quad t_{\text{evap}} = \frac{5120\pi G^2 M^3}{\hbar c^4}`,
          },
        ],
        variables: [
          { symbol: String.raw`T_H`, meaning: String.raw`Nhiệt độ bức xạ Hawking (lỗ đen $1\,M_\odot$ có $T_H \approx 6\times 10^{-8}\unit{K}$, rất lạnh)`, unit: 'K' },
          { symbol: String.raw`S_{\text{BH}}, A`, meaning: 'Entropy lỗ đen Bekenstein–Hawking và diện tích bề mặt chân trời sự kiện', unit: 'J/K ; m²' },
        ],
        applicableCondition: String.raw`Áp dụng cho lỗ đen Schwarzschild không quay, không tích điện trong khuôn khổ lí thuyết trường lượng tử trên nền không–thời gian cong (bán cổ điển, $M \gg M_P \approx 2,18\times 10^{-8}\unit{kg}$).`,
      },
      {
        id: 'f-fe-3-5',
        name: 'Định luật Hubble–Lemaître & Dịch chuyển đỏ Vũ trụ z',
        latex: String.raw`v = H_0 d \quad ; \quad 1 + z = \frac{\lambda_{\text{obs}}}{\lambda_{\text{emit}}} = \frac{a(t_0)}{a(t_{\text{emit}})}`,
        corollaries: [
          {
            label: String.raw`Xấp xỉ dịch chuyển đỏ nhỏ ($z \ll 1$), tham số Hubble tổng quát $H(t)$ & thời gian Hubble $t_H$`,
            latex: String.raw`z \approx \frac{v}{c} = \frac{H_0 d}{c} \quad ; \quad H(t) = \frac{\dot{a}(t)}{a(t)} \quad ; \quad t_H = \frac{1}{H_0} \approx 14\text{ tỉ năm}`,
          },
        ],
        variables: [
          { symbol: String.raw`H_0`, meaning: String.raw`Hằng số Hubble hiện nay ($\approx 67,4\text{–}73\unit{km/(s\cdot Mpc)} \approx 2,2\times 10^{-18}\unit{s^{-1}}$)`, unit: 's⁻¹ (hoặc km/(s·Mpc))' },
          { symbol: String.raw`z`, meaning: 'Độ dịch chuyển đỏ vũ trụ học do không gian giãn nở kéo dài bước sóng photon', unit: 'không thứ nguyên' },
          { symbol: String.raw`a(t)`, meaning: 'Hệ số tỉ lệ (scale factor) của vũ trụ, chuẩn hóa $a(t_0) = 1$ ở hiện tại', unit: 'không thứ nguyên' },
        ],
        applicableCondition: String.raw`Hệ thức tuyến tính $v = H_0 d$ đúng cho các thiên hà đủ xa (vượt qua vận tốc riêng cục bộ) và dịch chuyển đỏ nhỏ ($z \ll 1$); công thức $1+z = a(t_0)/a(t_{\text{emit}})$ đúng cho mọi $z$ trong vũ trụ FLRW.`,
      },
      {
        id: 'f-fe-3-6',
        name: 'Metric FLRW & Hệ 2 Phương trình Friedmann',
        latex: String.raw`\mathrm{d}s^2 = c^2\mathrm{d}t^2 - a^2(t)\left[\frac{\mathrm{d}r^2}{1 - k r^2} + r^2\left(\mathrm{d}\theta^2 + \sin^2\theta\,\mathrm{d}\phi^2\right)\right]`,
        corollaries: [
          {
            label: String.raw`Phương trình Friedmann thứ nhất (tốc độ giãn nở) & thứ hai (gia tốc giãn nở vũ trụ)`,
            latex: String.raw`\left(\frac{\dot{a}}{a}\right)^2 = \frac{8\pi G}{3}\rho - \frac{k c^2}{a^2} + \frac{\Lambda c^2}{3} \quad ; \quad \frac{\ddot{a}}{a} = -\frac{4\pi G}{3}\left(\rho + \frac{3p}{c^2}\right) + \frac{\Lambda c^2}{3}`,
          },
          {
            label: String.raw`Phương trình bảo toàn năng lượng vũ trụ (chất lưu lí tưởng $p = w\rho c^2$)`,
            latex: String.raw`\dot{\rho} + 3\frac{\dot{a}}{a}\left(\rho + \frac{p}{c^2}\right) = 0 \;\Longrightarrow\; \rho \propto a^{-3(1+w)} \quad \left(\rho_m \propto a^{-3}, \; \rho_r \propto a^{-4}, \; \rho_\Lambda = \text{const}\right)`,
          },
        ],
        variables: [
          { symbol: String.raw`k`, meaning: String.raw`Tham số độ cong không gian ($k = +1$: đóng/cầu; $k = 0$: phẳng; $k = -1$: mở/hyperbol)`, unit: 'm⁻² (hoặc chuẩn hóa ±1, 0)' },
          { symbol: String.raw`\rho, p`, meaning: 'Tổng mật độ khối lượng–năng lượng hiệu dụng và áp suất vũ trụ', unit: 'kg/m³ ; Pa' },
          { symbol: String.raw`\Lambda`, meaning: String.raw`Hằng số vũ trụ học đại diện năng lượng tối ($w = -1$, gây giãn nở gia tốc $\ddot{a} > 0$)`, unit: 'm⁻²' },
        ],
        applicableCondition: String.raw`Dựa trên Nguyên lí Vũ trụ học (vũ trụ đồng nhất và đẳng hướng trên quy mô lớn $\gtrsim 100\unit{Mpc}$) và Phương trình trường Einstein của Thuyết tương đối Rộng.`,
      },
      {
        id: 'f-fe-3-7',
        name: 'Mật độ tới hạn ρ_c, Tham số mật độ (Ω_m, Ω_r, Ω_Λ) & Bức xạ nền Vũ trụ CMB',
        latex: String.raw`\rho_c = \frac{3 H^2}{8\pi G} \quad ; \quad \Omega_m + \Omega_r + \Omega_\Lambda + \Omega_k = 1 \quad ; \quad T_{\text{CMB}}(z) = T_0(1 + z)`,
        corollaries: [
          {
            label: String.raw`Phương trình tiến hóa tham số Hubble $H(z)$ trong mô hình $\Lambda\text{CDM}$`,
            latex: String.raw`H(z) = H_0\sqrt{\Omega_{r,0}(1+z)^4 + \Omega_{m,0}(1+z)^3 + \Omega_{k,0}(1+z)^2 + \Omega_{\Lambda,0}}`,
          },
          {
            label: String.raw`Các thông số đo đạc Planck 2018 và mật độ năng lượng bức xạ nền CMB`,
            latex: String.raw`T_0 = 2,7255\unit{K}, \quad \Omega_{m,0} \approx 0,315, \quad \Omega_{\Lambda,0} \approx 0,685, \quad |\Omega_{k,0}| < 0,005 \quad ; \quad u_{\text{CMB}} = \frac{4\sigma}{c} T^4`,
          },
        ],
        variables: [
          { symbol: String.raw`\rho_c`, meaning: String.raw`Mật độ tới hạn để không gian vũ trụ phẳng ($\rho_{c,0} \approx 8,5\times 10^{-27}\unit{kg/m^3} \approx 5\text{ proton/m}^3$)`, unit: 'kg/m³' },
          { symbol: String.raw`\Omega_m, \Omega_r, \Omega_\Lambda`, meaning: 'Tham số mật độ không thứ nguyên của vật chất (baryon + tối), bức xạ và năng lượng tối', unit: 'không thứ nguyên' },
          { symbol: String.raw`T_{\text{CMB}}(z)`, meaning: String.raw`Nhiệt độ bức xạ nền vi sóng vũ trụ tại dịch chuyển đỏ $z$ (tái hợp ở $z \approx 1100, T \approx 3000\unit{K}$)`, unit: 'K' },
        ],
        applicableCondition: String.raw`Phổ CMB là phổ vật đen tuyệt đối chính xác nhất từng đo trong tự nhiên (sai lệch $\Delta T/T \sim 10^{-5}$ tạo mầm cấu trúc thiên hà); quy luật $T \propto (1+z) \propto a^{-1}$ đúng sau thời điểm tách ghép photon–vật chất ($z \lesssim 1100$).`,
      },
    ],
    applicableConditions: [
      String.raw`Thuyết tương đối rộng và mô hình $\Lambda\text{CDM}$ mô tả nhất quán dữ liệu CMB, siêu tân tinh loại Ia và dao động âm baryon (BAO), nhưng bản chất vi mô của vật chất tối ($\sim 26\%$) và năng lượng tối ($\sim 69\%$) vẫn là các bài toán mở.`,
    ],
    pitfalls: [
      String.raw`Sao có cấp sao biểu kiến $m = -1$ SÁNG HƠN sao có $m = +2$ (thang Pogson ngược chiều độ sáng).`,
      String.raw`Dịch chuyển đỏ vũ trụ $z > 1$ KHÔNG vi phạm giới hạn $v < c$ của Thuyết tương đối Hẹp vì $z$ xuất phát từ sự giãn nở của không gian FLRW, không phải chuyển động đặc thù xuyên qua không gian phẳng.`,
    ],
    examples: [
      {
        id: 'ex-fe-3-1',
        title: 'Khoảng cách sao từ môđun khoảng cách & Nhiệt độ CMB ở kỷ nguyên tái hợp',
        problem: String.raw`Một ngôi sao có cấp sao biểu kiến $m = +6,0$ và cấp sao tuyệt đối $M = +1,0$ (bỏ qua hấp thụ bụi). Tính khoảng cách $d$ từ Trái Đất tới ngôi sao theo parsec và năm ánh sáng.`,
        solution: String.raw`Áp dụng công thức môđun khoảng cách Pogson:
$$m - M = 5\log_{10}\left(\frac{d}{10\unit{pc}}\right) \Rightarrow 6,0 - 1,0 = 5\log_{10}\left(\frac{d}{10\unit{pc}}\right) \Rightarrow \log_{10}\left(\frac{d}{10\unit{pc}}\right) = 1.$$
Suy ra:
$$d = 10 \times 10^1 = 100\unit{pc} \approx 100 \times 3,262 = 326,2\unit{ly}.$$`,
        answer: String.raw`$d = 100\unit{pc} \approx 326,2\unit{ly}$`,
      },
    ],
    relatedTopic: 'Thuyết tương đối & Hấp dẫn',
    tags: ['thiên văn', 'vũ trụ học', 'pogson', 'parsec', 'jeans', 'eddington', 'chandrasekhar', 'hawking', 'bekenstein', 'hubble', 'flrw', 'friedmann', 'cmb', 'omega'],
  },

  // =========================================================================
  // NHÓM 3 (DOMAIN 12): VẬT LÍ THỰC NGHIỆM & XỬ LÍ SAI SỐ
  // =========================================================================
  {
    id: 'enc-fe-4-thuc-nghiem-sai-so',
    grade: 10,
    domainId: 'experimental-physics',
    level: 'olympiad',
    chapterId: 'enc-fe-c4',
    chapterTitle: 'Thực nghiệm & Dữ liệu · Sai số, Thống kê Gauss/Poisson, Hồi quy, χ² & Thứ nguyên',
    title: 'Vật lí Thực nghiệm & Xử lí Sai số: Độ lệch chuẩn, Gauss–Poisson, Truyền sai số, Trọng số, Hồi quy OLS, χ² & Định lí Π Buckingham',
    summary: String.raw`Bộ công thức thực nghiệm chuẩn mực từ phòng thí nghiệm THPT GDPT 2018 đến bài thi thực hành IPhO và nghiên cứu Đại học: giá trị trung bình, phân loại sai số tuyệt đối/tương đối/ngẫu nhiên/hệ thống, độ lệch chuẩn, phân bố Gauss và Poisson, quy tắc truyền sai số sơ cấp và đạo hàm riêng tổng quát, trung bình có trọng số, hồi quy tuyến tính bình phương tối thiểu và $R^2$, kiểm định $\chi^2$, phân tích thứ nguyên và định lí $\Pi$ Buckingham.`,
    keyPoints: [
      String.raw`Sai số phép đo tách thành sai số hệ thống (lệch cùng một phía do dụng cụ, điểm 0, mô hình — khắc phục bằng hiệu chuẩn) và sai số ngẫu nhiên (thăng giáng hai phía — giảm theo $1/\sqrt{N}$ khi tăng số lần đo $N$).`,
      String.raw`Khi đại lượng $f(x_1,\dots,x_n)$ đo gián tiếp, quy tắc THPT cộng tuyến tính cận trên, còn chuẩn phòng thí nghiệm quốc tế (GUM / IPhO) cộng vuông góc theo đạo hàm riêng $\sigma_f = \sqrt{\sum(\pdv{f}{x_i}\sigma_{x_i})^2}$.`,
      String.raw`Khi ghép nhiều phép đo độc lập có độ chính xác khác nhau, mỗi kết quả phải được gán trọng số nghịch đảo phương sai $w_i = 1/\sigma_i^2$ để cho ước lượng có phương sai nhỏ nhất.`,
      String.raw`Hồi quy tuyến tính OLS kết hợp kiểm định $\chi^2_\nu \approx 1$ kiểm chứng định lượng mô hình lí thuyết; định lí $\Pi$ Buckingham giúp tìm dạng quy luật vật lí từ thứ nguyên trước cả khi giải phương trình vi phân.`,
    ],
    formulas: [
      {
        id: 'f-fe-4-1',
        name: 'Giá trị trung bình, Sai số tuyệt đối/tương đối & Độ lệch chuẩn mẫu',
        latex: String.raw`\bar{x} = \frac{1}{N}\sum_{i=1}^N x_i \quad ; \quad s = \sqrt{\frac{1}{N - 1}\sum_{i=1}^N (x_i - \bar{x})^2} \quad ; \quad s_{\bar{x}} = \frac{s}{\sqrt{N}}`,
        corollaries: [
          {
            label: String.raw`Quy tắc THPT (sai số tuyệt đối tổng $\Delta x$, sai số tỉ đối $\delta x$) & Độ bất đảm bảo chuẩn GUM ($u_A, u_B$)`,
            latex: String.raw`\overline{\Delta x} = \frac{1}{N}\sum_{i=1}^N |\bar{x} - x_i|, \quad \Delta x = \overline{\Delta x} + \Delta x_{\text{dc}}, \quad \delta x = \frac{\Delta x}{|\bar{x}|}\cdot 100\% \quad ; \quad u_c = \sqrt{u_A^2 + u_B^2}, \; u_B = \frac{\Delta_{\text{dc}}}{\sqrt{3}}`,
          },
        ],
        variables: [
          { symbol: String.raw`s, s_{\bar{x}}`, meaning: 'Độ lệch chuẩn mẫu (hiệu chỉnh Bessel $N-1$) và sai số chuẩn của giá trị trung bình', unit: 'đơn vị $x$' },
          { symbol: String.raw`\Delta x_{\text{dc}}`, meaning: 'Sai số hệ thống/dụng cụ (thường lấy bằng nửa hoặc một độ chia nhỏ nhất của thang đo)', unit: 'đơn vị $x$' },
          { symbol: String.raw`u_A, u_B`, meaning: String.raw`Độ bất đảm bảo loại A (thống kê $s_{\bar{x}}$) và loại B (dụng cụ/tài liệu kĩ thuật)`, unit: 'đơn vị $x$' },
        ],
        applicableCondition: String.raw`Độ lệch chuẩn mẫu dùng $N-1$ cho ước lượng không chệch phương sai từ mẫu hữu hạn ($N \ge 2$). Ghi kết quả cuối $x = \bar{x} \pm \Delta x$ luôn làm tròn sai số tới $1\text{–}2$ chữ số có nghĩa và khớp hàng thập phân cho $\bar{x}$.`,
      },
      {
        id: 'f-fe-4-2',
        name: 'Phân bố Xác suất Gauss (Chuẩn) & Phân bố Poisson',
        latex: String.raw`P_{\text{Gauss}}(x) = \frac{1}{\sigma\sqrt{2\pi}}\exp\left[-\frac{(x - \mu)^2}{2\sigma^2}\right] \quad ; \quad P_{\text{Poisson}}(k; \mu) = \frac{\mu^k e^{-\mu}}{k!}, \quad \sigma = \sqrt{\mu}`,
        corollaries: [
          {
            label: String.raw`Quy tắc độ tin cậy $1\sigma - 2\sigma - 3\sigma$ của phân bố Gauss & Sai số phép đếm hạt`,
            latex: String.raw`P(|x-\mu|\le \sigma) = 68,27\%, \quad P(|x-\mu|\le 2\sigma) = 95,45\%, \quad P(|x-\mu|\le 3\sigma) = 99,73\% \quad ; \quad N_{\text{đếm}} = N \pm \sqrt{N}`,
          },
        ],
        variables: [
          { symbol: String.raw`\mu, \sigma`, meaning: 'Giá trị kì vọng (trung bình tổng thể) và độ lệch chuẩn đặc trưng độ phân tán', unit: 'đơn vị $x$' },
          { symbol: String.raw`k`, meaning: String.raw`Số sự kiện ngẫu nhiên độc lập đếm được trong khoảng thời gian cố định ($k = 0,1,2,\dots$)`, unit: 'không thứ nguyên' },
        ],
        applicableCondition: String.raw`Phân bố Gauss mô tả nhiễu ngẫu nhiên liên tục từ nhiều nguyên nhân nhỏ độc lập (định lí giới hạn trung tâm). Phân bố Poisson áp dụng cho các biến cố rời rạc hiếm xảy ra ngẫu nhiên với tốc độ trung bình không đổi (đếm phân rã phóng xạ, đếm photon); khi $\mu \gtrsim 20$, Poisson tiệm cận Gauss với $\sigma = \sqrt{\mu}$.`,
      },
      {
        id: 'f-fe-4-3',
        name: 'Quy tắc Truyền sai số (Tổng/Hiệu, Tích/Thương/Lũy thừa & Đạo hàm riêng tổng quát)',
        latex: String.raw`\sigma_f = \sqrt{\sum_{i=1}^n \left(\pdv{f}{x_i}\sigma_{x_i}\right)^2 + 2\sum_{i < j}\left(\pdv{f}{x_i}\right)\left(\pdv{f}{x_j}\right)\mathrm{Cov}(x_i, x_j)}`,
        corollaries: [
          {
            label: String.raw`Tổng/Hiệu $f = a x \pm b y$ (chuẩn Gauss độc lập & cận trên THPT)`,
            latex: String.raw`\sigma_f = \sqrt{(a\sigma_x)^2 + (b\sigma_y)^2} \quad ; \quad \Delta f_{\text{THPT}} = |a|\Delta x + |b|\Delta y`,
          },
          {
            label: String.raw`Tích/Thương/Lũy thừa $f = c\, x^a y^b$ (chuẩn Gauss độc lập & cận trên THPT)`,
            latex: String.raw`\frac{\sigma_f}{|f|} = \sqrt{\left(a\frac{\sigma_x}{x}\right)^2 + \left(b\frac{\sigma_y}{y}\right)^2} \quad ; \quad \frac{\Delta f_{\text{THPT}}}{|f|} = |a|\frac{\Delta x}{|x|} + |b|\frac{\Delta y}{|y|}`,
          },
        ],
        variables: [
          { symbol: String.raw`\pdv{f}{x_i}`, meaning: String.raw`Đạo hàm riêng của hàm đo gián tiếp $f(x_1,\dots,x_n)$ tính tại các giá trị trung bình`, unit: 'đơn vị $f$ / đơn vị $x_i$' },
          { symbol: String.raw`\mathrm{Cov}(x_i, x_j)`, meaning: 'Hiệp phương sai giữa hai biến đo (bằng $0$ nếu các phép đo độc lập thống kê)', unit: 'tích đơn vị $x_i x_j$' },
        ],
        applicableCondition: String.raw`Khai triển Taylor bậc nhất yêu cầu sai số tương đối nhỏ để $f$ gần như tuyến tính trên miền $[\bar{x}_i - \sigma_{x_i}, \bar{x}_i + \sigma_{x_i}]$. Với các biến độc lập, số hạng hiệp phương sai bằng $0$.`,
      },
      {
        id: 'f-fe-4-4',
        name: 'Trung bình có trọng số (Weighted Mean)',
        latex: String.raw`\bar{x}_w = \frac{\sum_{i=1}^N w_i x_i}{\sum_{i=1}^N w_i}, \qquad w_i = \frac{1}{\sigma_i^2} \quad ; \quad \sigma_{\bar{x}_w} = \frac{1}{\sqrt{\sum_{i=1}^N w_i}}`,
        corollaries: [
          {
            label: String.raw`Trường hợp 2 phép đo độc lập $(x_1 \pm \sigma_1)$ và $(x_2 \pm \sigma_2)$`,
            latex: String.raw`\bar{x}_w = \frac{x_1/\sigma_1^2 + x_2/\sigma_2^2}{1/\sigma_1^2 + 1/\sigma_2^2} \quad ; \quad \frac{1}{\sigma_{\bar{x}_w}^2} = \frac{1}{\sigma_1^2} + \frac{1}{\sigma_2^2}`,
          },
        ],
        variables: [
          { symbol: String.raw`w_i`, meaning: 'Trọng số thống kê của phép đo thứ $i$ (sai số càng nhỏ thì trọng số càng lớn)', unit: '(đơn vị $x$)⁻²' },
          { symbol: String.raw`\sigma_{\bar{x}_w}`, meaning: String.raw`Sai số chuẩn của giá trị trung bình có trọng số (luôn nhỏ hơn mọi $\sigma_i$ thành phần)`, unit: 'đơn vị $x$' },
        ],
        applicableCondition: String.raw`Áp dụng khi tổng hợp các phép đo độc lập cùng một đại lượng vật lí (không có sai số hệ thống mâu thuẫn nhau); nên kiểm tra tính nhất quán nội bộ bằng $\chi^2_\nu$ trước khi kết hợp.`,
      },
      {
        id: 'f-fe-4-5',
        name: 'Hồi quy tuyến tính Bình phương tối thiểu (OLS) & Hệ số tương quan R²',
        latex: String.raw`y = a x + b \quad ; \quad a = \frac{N\sum x_i y_i - (\sum x_i)(\sum y_i)}{N\sum x_i^2 - (\sum x_i)^2} = \frac{\sum (x_i - \bar{x})(y_i - \bar{y})}{\sum (x_i - \bar{x})^2}, \quad b = \bar{y} - a\bar{x}`,
        corollaries: [
          {
            label: String.raw`Hệ số tương quan Pearson $r$ & Hệ số xác định $R^2$`,
            latex: String.raw`r = \frac{\sum (x_i - \bar{x})(y_i - \bar{y})}{\sqrt{\sum (x_i - \bar{x})^2 \sum (y_i - \bar{y})^2}}, \quad R^2 = r^2 = 1 - \frac{\sum (y_i - \hat{y}_i)^2}{\sum (y_i - \bar{y})^2}`,
          },
          {
            label: String.raw`Độ bất đảm bảo của hệ số góc $\sigma_a$ và tung độ gốc $\sigma_b$ (sai số $y$ đồng đều $\sigma_y$)`,
            latex: String.raw`s_y = \sqrt{\frac{1}{N - 2}\sum (y_i - a x_i - b)^2} \quad ; \quad \sigma_a = \frac{s_y}{\sqrt{\sum (x_i - \bar{x})^2}} \quad ; \quad \sigma_b = s_y\sqrt{\frac{\sum x_i^2}{N\sum (x_i - \bar{x})^2}}`,
          },
        ],
        variables: [
          { symbol: String.raw`a, b`, meaning: 'Hệ số góc (slope) và tung độ gốc (intercept) của đường thẳng khớp tối ưu', unit: 'đơn vị $y/x$ ; đơn vị $y$' },
          { symbol: String.raw`R^2`, meaning: String.raw`Hệ số xác định ($0 \le R^2 \le 1$; càng gần $1$ thì mô hình tuyến tính giải thích dữ liệu càng sát)`, unit: 'không thứ nguyên' },
        ],
        applicableCondition: String.raw`OLS không trọng số giả thiết sai số trên biến độc lập $x_i$ không đáng kể và phương sai trên $y_i$ đồng nhất. Nếu các điểm đo có sai số $\sigma_{y_i}$ khác nhau, cần thay mỗi tổng bằng tổng có trọng số $w_i = 1/\sigma_{y_i}^2$.`,
      },
      {
        id: 'f-fe-4-6',
        name: 'Kiểm định Độ phù hợp Chi-bình phương (χ² và χ² rút gọn)',
        latex: String.raw`\chi^2 = \sum_{i=1}^N \frac{(O_i - E_i)^2}{\sigma_i^2} \quad ; \quad \chi_\nu^2 = \frac{\chi^2}{\nu}, \qquad \nu = N - p`,
        corollaries: [
          {
            label: String.raw`Kiểm định $\chi^2$ Pearson cho dữ liệu đếm tần suất (phân bố Poisson $\sigma_i^2 = E_i$)`,
            latex: String.raw`\chi^2 = \sum_{i=1}^N \frac{(O_i - E_i)^2}{E_i}`,
          },
        ],
        variables: [
          { symbol: String.raw`O_i, E_i`, meaning: 'Giá trị quan sát thực nghiệm và giá trị tiên đoán bởi mô hình lí thuyết tại điểm thứ $i$', unit: 'cùng đơn vị' },
          { symbol: String.raw`\nu = N - p`, meaning: 'Số bậc tự do bằng số điểm dữ liệu $N$ trừ số tham số tự do $p$ đã khớp', unit: 'số nguyên dương' },
          { symbol: String.raw`\chi_\nu^2`, meaning: String.raw`Chi-bình phương rút gọn ($\chi_\nu^2 \approx 1$: mô hình khớp tốt; $\gg 1$: mô hình sai hoặc ước lượng $\sigma_i$ quá nhỏ; $\ll 1$: ước lượng $\sigma_i$ quá lớn)`, unit: 'không thứ nguyên' },
        ],
        applicableCondition: String.raw`Giả thiết các sai số đo độc lập và tuân theo phân bố chuẩn quanh giá trị lí thuyết; với dữ liệu đếm Pearson yêu cầu số đếm kì vọng mỗi ô $E_i \gtrsim 5$.`,
      },
      {
        id: 'f-fe-4-7',
        name: 'Phân tích Thứ nguyên & Định lí Π Buckingham',
        latex: String.raw`[Q] = \mathsf{L}^a\,\mathsf{M}^b\,\mathsf{T}^c\,\mathsf{I}^d\,\mathsf{\Theta}^e\,\mathsf{N}^f\,\mathsf{J}^g \quad ; \quad f(q_1,\dots,q_n) = 0 \;\Longleftrightarrow\; \Phi(\Pi_1, \Pi_2, \dots, \Pi_k) = 0, \quad k = n - r`,
        corollaries: [
          {
            label: String.raw`Ví dụ kinh điển: Chu kì con lắc đơn & Bán kính sóng nổ Taylor–Sedov từ phân tích thứ nguyên`,
            latex: String.raw`T = C\sqrt{\frac{\ell}{g}} \; (n=3, r=2 \Rightarrow k=1) \quad ; \quad R(t) = C\left(\frac{E t^2}{\rho_0}\right)^{1/5}`,
          },
        ],
        variables: [
          { symbol: String.raw`\mathsf{L, M, T, I, \Theta, N, J}`, meaning: '7 thứ nguyên cơ bản SI: chiều dài, khối lượng, thời gian, dòng điện, nhiệt độ, lượng chất, cường độ sáng', unit: 'thứ nguyên cơ bản' },
          { symbol: String.raw`n, r, k`, meaning: String.raw`Số biến vật lí liên quan, hạng của ma trận thứ nguyên (số thứ nguyên độc lập) và số tổ hợp không thứ nguyên $\Pi_j$`, unit: 'số nguyên dương' },
        ],
        applicableCondition: String.raw`Mọi phương trình vật lí đúng đắn đều phải đồng nhất thứ nguyên ở hai vế. Định lí $\Pi$ Buckingham xác định số nhóm không thứ nguyên độc lập nhưng không xác định được hằng số không thứ nguyên (như $2\pi, \frac{1}{2}$) hoặc dạng hàm $\Phi$.`,
      },
    ],
    applicableConditions: [
      String.raw`Trong mọi phép đo thực nghiệm, cần kiểm tra và loại trừ sai số thô (outliers) có nguyên nhân rõ ràng trước khi tính $\bar{x}, s$ hoặc khớp hồi quy.`,
      String.raw`Khi tuyến tính hóa hàm phi tuyến (như $y = A x^\alpha \Rightarrow \ln y = \ln A + \alpha\ln x$), cần lưu ý sai số trên $\ln y$ là $\sigma_{\ln y} = \sigma_y / y$ (không còn đồng nhất giữa các điểm!).`,
    ],
    pitfalls: [
      String.raw`Lấy hiệu sai số khi tính phép trừ hoặc phép chia: sai số của $x - y$ là $\Delta x + \Delta y$ (hoặc $\sqrt{\sigma_x^2 + \sigma_y^2}$), KHÔNG BAO GIỜ là hiệu!`,
      String.raw`Nhầm $R^2$ cao là bằng chứng tuyệt đối cho quan hệ tuyến tính: cần luôn kiểm tra biểu đồ phần dư (residuals) và giá trị $\chi_\nu^2$.`,
    ],
    examples: [
      {
        id: 'ex-fe-4-1',
        title: 'Truyền sai số Gauss & Trung bình có trọng số cho gia tốc trọng trường g',
        problem: String.raw`Hai phòng thí nghiệm độc lập đo gia tốc trọng trường tại cùng một địa điểm thu được $g_1 = 9,80 \pm 0,04\unit{m/s^2}$ và $g_2 = 9,83 \pm 0,02\unit{m/s^2}$. Tính giá trị trung bình có trọng số $\bar{g}_w$ và độ bất đảm bảo $\sigma_w$.`,
        solution: String.raw`Tính trọng số nghịch đảo phương sai của từng phép đo:
$$w_1 = \frac{1}{0,04^2} = 625\unit{m^{-2}\cdot s^4}, \qquad w_2 = \frac{1}{0,02^2} = 2500\unit{m^{-2}\cdot s^4}.$$
Giá trị trung bình có trọng số:
$$\bar{g}_w = \frac{w_1 g_1 + w_2 g_2}{w_1 + w_2} = \frac{625\times 9,80 + 2500\times 9,83}{625 + 2500} = \frac{6125 + 24575}{3125} = 9,824\unit{m/s^2}.$$
Độ bất đảm bảo kết hợp:
$$\sigma_w = \frac{1}{\sqrt{w_1 + w_2}} = \frac{1}{\sqrt{3125}} \approx 0,018\unit{m/s^2} \approx 0,02\unit{m/s^2}.$$
Làm tròn đúng quy tắc: $g = 9,82 \pm 0,02\unit{m/s^2}$ (hoặc $9,824 \pm 0,018\unit{m/s^2}$ giữ 2 chữ số có nghĩa ở sai số).`,
        answer: String.raw`$g = 9,824 \pm 0,018\unit{m/s^2}$`,
      },
    ],
    relatedTopic: 'Động học',
    tags: ['thực nghiệm', 'sai số', 'độ lệch chuẩn', 'gauss', 'poisson', 'truyền sai số', 'trọng số', 'hồi quy', 'r2', 'chi bình phương', 'thứ nguyên', 'buckingham'],
  },
];
