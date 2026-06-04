const express = require('express');
const path = require('path'); 
const app = express();
const PORT = 3000;

// public 폴더 안의 정적 파일(index.html, style.css 등)을 사용할 수 있게 설정
app.use(express.static('public'));

// 1. 첫 화면 접속 시 public/index.html 열기
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 2. 도서 목록 페이지
app.get('/books', (req, res) => {
    res.send('<h1>도서 목록 페이지</h1>');
});

// 3. 대여 규칙 페이지
app.get('/rule', (req, res) => {
    res.send('<h1>대여 규칙 페이지</h1>');
});

// 4. 도서 대여 신청 처리 및 읽기 페이지 이동 링크 포함
app.get('/rent', (req, res) => {
    const name = req.query.studentName;
    const book = req.query.bookName;
    const days = Number(req.query.days);

    // 공통 뼈대
    const htmlHeader = `
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>도서 대여 결과</title>
            <link rel="stylesheet" href="/style.css">
        </head>
        <body style="padding: 20px;">
    `;
    const htmlFooter = `</body>`;

    // [예외 처리] 이름/도서명/일수/등록 도서 검증
    if (!name || !book || isNaN(days) || days < 1 || days > 30) {
        res.send(htmlHeader + `<div class="result-container"><h1>❌ 대여 실패</h1><p>입력값을 다시 확인해 주세요.</p><a href="/" class="btn-back">다시 신청하기</a></div>` + htmlFooter);
        return;
    }

    let pricePerDay = 0;
    if (book === '인공지능의 이해') pricePerDay = 1000;
    else if (book === '웹프로그래밍') pricePerDay = 1500;
    else if (book === '데이터분석입문') pricePerDay = 2000;

    if (pricePerDay === 0) {
        res.send(htmlHeader + `<div class="result-container"><h1>❌ 등록되지 않은 도서</h1><a href="/" class="btn-back">다시 신청하기</a></div>` + htmlFooter);
        return;
    }

    // 날짜 및 금액 계산
    const returnDate = new Date();
    returnDate.setDate(returnDate.getDate() + days);
    const returnDateString = `${returnDate.getFullYear()}년 ${returnDate.getMonth() + 1}월 ${returnDate.getDate()}일`;
    const total = pricePerDay * days;

    // 최종 대여 성공 페이지 (읽기 링크 추가됨)
    res.send(htmlHeader + `
        <h1>🎉 대여 신청 완료</h1>
        <div class="result-container">
            <p>${name}님, '${book}' 대여가 완료되었습니다.</p>
            <p>반납 기한: <strong>${returnDateString}</strong></p>
            <p>결제 금액: ${total.toLocaleString()}원</p>
            
            <div style="margin-top: 25px;">
                <a href="/read?book=${encodeURIComponent(book)}" style="padding:10px 20px; background:#2ecc71; color:white; text-decoration:none; border-radius:5px; font-weight:bold;">지금 바로 책 읽기</a>
                <a href="/" style="margin-left:15px; color:#666;">처음으로</a>
            </div>
        </div>

        <script>
            // 브라우저의 localStorage에 책 목록 저장
            let myBooks = JSON.parse(localStorage.getItem('myBooks') || '[]');
            
            // 중복 대여 방지 및 목록 추가
            if (!myBooks.includes('${book}')) {
                myBooks.push('${book}');
                localStorage.setItem('myBooks', JSON.stringify(myBooks));
            }
        </script>
    ` + htmlFooter);
});
const fs = require('fs'); // 파일 읽기 모듈 추가 (맨 윗줄에 추가)

app.get('/read', (req, res) => {
    const bookTitle = req.query.book;

    // 책 제목과 파일명 매핑
    const files = {
        '인공지능의 이해': 'ai_book.html',
        '웹프로그래밍': 'web_book.html',
        '데이터분석입문': 'data_book.html'
    };

    const fileName = files[bookTitle];

    // 파일이 존재하면 읽어서 보여줌
    if (fileName) {
        fs.readFile(path.join(__dirname, 'public', fileName), 'utf8', (err, data) => {
            if (err) {
                res.send("파일을 불러오는 중 오류가 발생했습니다.");
                return;
            }
            // 읽어온 내용을 템플릿에 넣어서 전송
            res.send(`
                <html>
                    <head><link rel="stylesheet" href="/style.css"></head>
                    <body style="background-color: #f4f7f6;">
                        <div class="read-container">
                            <h1>📖 ${bookTitle}</h1>
                            ${data}
                            <hr><a href="/">목록으로 돌아가기</a>
                        </div>
                    </body>
                </html>
            `);
        });
    } else {
        res.send("준비 중인 책입니다.");
    }
});
app.get('/my-library', (req, res) => {
    res.send(`
        <html>
            <head>
                <link rel="stylesheet" href="/style.css">
                <script>
                    // 브라우저에 저장된 내 책 목록 가져오기
                    function loadMyBooks() {
                        const books = JSON.parse(localStorage.getItem('myBooks') || '[]');
                        const list = document.getElementById('bookList');
                        
                        if (books.length === 0) {
                            list.innerHTML = '<li>대여한 책이 없습니다.</li>';
                            return;
                        }
                        
                        books.forEach(book => {
                            list.innerHTML += '<li>' + book + 
                                ' <a href="/read?book=' + encodeURIComponent(book) + '">[읽기]</a></li>';
                        });
                    }
                    window.onload = loadMyBooks;
                </script>
            </head>
            <body>
                <div class="read-container">
                    <h1>📚 내 서재</h1>
                    <ul id="bookList"></ul>
                    <a href="/">목록으로 돌아가기</a>
                </div>
            </body>
        </html>
    `);
});

// 서버 포트 리스닝 시작
app.listen(PORT, () => {
    console.log(`서버 실행 중: http://localhost:${PORT}`);
});