jQuery(function ($) {
  $('.store_slick').slick({
    autoplay: true,
    autoplaySpeed: 3000,
    arrows: true,
    adaptiveHeight: true,
    slidesToShow: 1,
    infinite: true,
    speed: 2000,
    prevArrow: '<button type="button" class="slick-prev" aria-label="이전 매장">이전 매장</button>',
    nextArrow: '<button type="button" class="slick-next" aria-label="다음 매장">다음 매장</button>'
  });

  const tabs = $('#main_03 [role="tab"]');
  const panels = $('#main_03 [role="tabpanel"]');

  function showTab(index) {
    tabs.attr({'aria-selected': 'false', tabindex: '-1'}).parent().removeClass('on');
    tabs.eq(index).attr({'aria-selected': 'true', tabindex: '0'}).parent().addClass('on');
    panels.prop('hidden', true).eq(index).prop('hidden', false);
  }

  tabs.on('mouseenter click', function () {
    showTab(tabs.index(this));
  });

  tabs.on('keydown', function (event) {
    const current = tabs.index(this);
    const positions = {
      ArrowLeft: (current + tabs.length - 1) % tabs.length,
      ArrowRight: (current + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    };
    const next = positions[event.originalEvent?.key];
    if (typeof next !== 'number') return;
    event.preventDefault();
    showTab(next);
    tabs.eq(next).focus();
  });
});
