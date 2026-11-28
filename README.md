# TUVI247
Website tiếng Việt để lập lá số Tử Vi Đẩu Số, gieo quẻ Kinh Dịch và tra cứu Chu Dịch. Website triển khai tĩnh trên GitHub Pages.

## Công nghệ
- Next.js static export, React và TypeScript.
- Engine lập lá số từ https://github.com/Renhuai123/ziwei-doushu
- iztro và lunar-javascript.

## Chạy cục bộ
npm install
npm run dev

## Kiểm tra và build
npm run typecheck
npm run test:regression
npm run build

## Triển khai
Workflow `.github/workflows/publish-pages.yml` build static export và cập nhật GitHub Pages từ thư mục gốc. Trang Tử Vi đang xuất bản là `index.html` ở gốc repo. Bản xuất Next.js cập nhật `/kinh-dich/` và các tài nguyên liên quan. Workflow giữ lại `index.html` gốc cùng `CNAME`.

## Kinh Dịch

Trang `/kinh-dich/` hỗ trợ đồng xu thật, gieo xu trực tuyến, nhập sáu hào và Mai Hoa theo hai hoặc ba số. Với Mai Hoa, hai số đầu lần lượt xác định thượng quái và hạ quái theo thứ tự Tiên thiên. Tổng hai số xác định hào động nếu bỏ trống số thứ ba. Kết quả dùng bộ quy tắc đọc Chu Hy và phần luận tiếng Việt của dự án. Thư viện tìm quẻ theo tên Việt, chữ Hán, pinyin, từ khóa hoặc số quẻ. Nguồn kinh văn và ghi công dữ liệu có trong `NOTICE` và trang tra cứu.

## Phạm vi
Bộ máy nguồn hỗ trợ lập lá số, an sao, tứ hóa, đại hạn và nhận diện cách cục. Repo nguồn không cung cấp thư viện luận đoán thương mại, prompt AI hoặc API giải đoán; website không giả lập rằng các phần đó đã có.

## Giấy phép
Mã nguồn engine tích hợp theo MIT. Xem LICENSE-ziwei-doushu và NOTICE. Không sao chép các trích dẫn có điều kiện phi thương mại hoặc dữ liệu luận giải riêng biệt.

Engine source revision: d4ae2ac231a47146d9e2801fc9a017d712cb3289.
