// 모달 열기 함수
function openModal(bookName) {
    const modal = document.getElementById("bookModal");
    const title = document.getElementById("modalTitle");
    const body = document.getElementById("modalBody");

    // 선택한 책에 따른 내용 설정
    const content = {
        '인공지능의 이해': '인공지능은 컴퓨터가 학습을 통해 데이터를 처리하고 판단하는 기술입니다. 이 책에서는 AI의 기본 원리와 활용 사례를 다룹니다.',
        '웹프로그래밍': '웹사이트를 만드는 기초인 HTML, CSS, JavaScript의 동작 원리를 친절하게 설명합니다.',
        '데이터분석입문': '흩어져 있는 데이터 속에서 의미 있는 정보를 찾아내는 데이터 과학의 기초 입문서입니다.'
    };

    title.innerText = bookName;
    body.innerText = content[bookName] || '내용을 준비 중입니다.';
    modal.style.display = "block";
}

// 모달 닫기 함수
function closeModal() {
    document.getElementById("bookModal").style.display = "none";
}
// 모달 배경 클릭 시 닫기
window.onclick = function(event) {
    const modal = document.getElementById("bookModal");
    if (event.target == modal) {
        closeModal();
    }
}