# Nhặt, nơi nhặt ý tưởng website

Thư viện mẫu website chạy thật. Khách nói mình làm web cho ngành nào, muốn kiểu trang gì, rồi dùng thử và tải mã về.

Xem trang: https://vnbeestack.github.io/nhat/

## Chạy

Cần Node.js 22 trở lên.

    npm install
    npm run dev              # mở trang khi đang sửa
    npm run build            # bản đưa lên hosting, nằm trong dist/
    npm run build:motfile    # gói thành một file HTML, nằm trong dist-motfile/

`dist/` là trang tĩnh, đưa lên hosting tĩnh nào cũng được.

## Đưa lên mạng

Mỗi lần đẩy lên nhánh `main`, `.github/workflows/deploy.yml` tự build và cập nhật GitHub Pages sau khoảng một phút. Theo dõi ở thẻ Actions của repo.

## Thêm một mẫu mới

    npm run moi -- "Tiệm hoa trong hộp thư"

Lệnh này tạo `templates/tiem-hoa-trong-hop-thu/` gồm hai file:

- `index.html`: trang mẫu, viết trọn trong một file.
- `meta.json`: thông tin hiện trên thư viện.

Lưu lại là mẫu xuất hiện, không phải sửa file nào khác. Muốn bỏ một mẫu thì xoá thư mục của nó.

| Trong meta.json | Ý nghĩa |
|---|---|
| `ten`, `tomtat` | Tên và một hai câu mô tả |
| `nganh` | Các ngành hợp với mẫu. Ngành mới tự vào ô chọn ở đầu trang |
| `kieu` | Kiểu trang. Kiểu mới cũng tự vào ô chọn |
| `nguon` | Ý tưởng lấy từ đâu |
| `hop`, `kythuat` | Hợp với ai, dùng kỹ thuật gì |
| `mau` | Màu nền hiện trong lúc chờ ảnh |
| `thutu` | Số nhỏ đứng trước. Bỏ trống thì xếp cuối |

Ảnh bìa: chưa có ảnh thì thư viện hiện luôn trang thật thu nhỏ. Để trang nhẹ hơn, chụp ảnh bằng:

    npx playwright install chromium   # chỉ lần đầu
    npm run anh                       # chụp mẫu chưa có ảnh
    npm run anh -- ga-cuoi            # chụp lại một mẫu

## Lưu ý

- Mẫu chạy trong iframe có `sandbox`, nên không đọc được dữ liệu của trang thư viện. `localStorage` cũng không dùng được khi xem thử.
- Phông chữ tải từ jsDelivr (gói Fontsource), nên cần có mạng.
- Tên thương hiệu, giá, số điện thoại trong các mẫu là chữ minh hoạ.
- "Đã lưu" nằm trong trình duyệt của từng khách, không có máy chủ.

## Công nghệ

React 19, TypeScript 7, Vite 8. Trang thư viện dùng View Transitions, `appearance: base-select` cho ô chọn và thẻ `dialog`. Các mẫu là HTML, CSS, JavaScript thuần, có mẫu dùng WebGL2, Web Audio, Canvas và variable font.
