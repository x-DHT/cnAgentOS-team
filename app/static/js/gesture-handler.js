/**
 * 视觉手势页面端处理器
 * 监听来自父窗口的手势消息并执行对应操作
 */
(function() {
  'use strict';

  if (window === window.top) return;

  function getLayer() {
    if (typeof layui !== 'undefined' && layui.layer) return layui.layer;
    if (typeof parent !== 'undefined' && parent.layui && parent.layui.layer) return parent.layui.layer;
    return null;
  }

  function getJQuery() {
    if (typeof layui !== 'undefined' && layui.$) return layui.$;
    return null;
  }

  function confirmDelete(msg, callback) {
    var layer = getLayer();
    if (layer && layer.confirm) {
      layer.confirm(msg || '确认删除当前选中项？', { icon: 3, title: '手势确认', area: 'auto', scrollbar: false }, function(idx) {
        layer.close(idx);
        if (callback) callback();
      });
    } else if (typeof parent !== 'undefined' && parent.layui && parent.layui.layer) {
      parent.layui.layer.confirm(msg || '确认删除当前选中项？', { icon: 3, title: '手势确认', area: 'auto', scrollbar: false }, function(idx) {
        parent.layui.layer.close(idx);
        if (callback) callback();
      });
    } else if (confirm(msg || '确认删除当前选中项？')) {
      if (callback) callback();
    }
  }

  function clearActiveInput() {
    var el = document.activeElement;
    if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) {
      el.value = '';
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    }

    var inputs = document.querySelectorAll('input[type="text"], input[type="search"], input:not([type]), textarea');
    for (var i = 0; i < inputs.length; i++) {
      if (inputs[i].value && inputs[i].value.trim()) {
        inputs[i].value = '';
        inputs[i].dispatchEvent(new Event('input', { bubbles: true }));
        inputs[i].dispatchEvent(new Event('change', { bubbles: true }));
        return true;
      }
    }

    var contentEditable = document.querySelector('[contenteditable="true"]');
    if (contentEditable) {
      contentEditable.textContent = '';
      contentEditable.dispatchEvent(new Event('input', { bubbles: true }));
      return true;
    }

    return false;
  }

  function navigateToChatWithAssistant() {
    var url = '/admin/chat-employee-manage';
    var $ = getJQuery();

    if (parent && parent.document) {
      var frame = parent.document.getElementById('contentFrame');
      if (frame) {
        frame.src = url;
        setTimeout(function() {
          try {
            if (frame.contentWindow && frame.contentWindow.GesturePageHandler) {
              frame.contentWindow.GesturePageHandler.onOkGesture();
            }
          } catch (e) {}
        }, 800);
        return;
      }
    }

    window.location.href = url;
  }

  function showToast(msg) {
    if (parent && parent.window && parent.window.GestureEngine) {
      parent.window.GestureEngine._showToast(msg);
      return;
    }
    var layer = getLayer();
    if (layer && layer.msg) {
      layer.msg(msg, { icon: 1, time: 2000 });
    }
  }

  function triggerRefresh() {
    if (typeof window.GesturePageHandler !== 'undefined' && window.GesturePageHandler.onRefresh) {
      window.GesturePageHandler.onRefresh();
      return;
    }

    if (typeof window.refreshPage === 'function') {
      window.refreshPage();
      return;
    }

    var refreshBtns = document.querySelectorAll('button');
    for (var i = 0; i < refreshBtns.length; i++) {
      var text = (refreshBtns[i].textContent || '').trim();
      if (text === '刷新' || text === 'refresh' || text === '重新加载') {
        refreshBtns[i].click();
        return;
      }
    }

    location.reload();
  }

  function triggerDelete() {
    if (typeof window.GesturePageHandler !== 'undefined' && window.GesturePageHandler.onDelete) {
      window.GesturePageHandler.onDelete();
      return;
    }

    confirmDelete('确认删除当前选中项？', function() {
      var deleteBtns = document.querySelectorAll('.layui-btn-danger, .btn-delete, [data-action="delete"], [lay-event="del"]');
      for (var i = 0; i < deleteBtns.length; i++) {
        if (deleteBtns[i].offsetParent !== null) {
          deleteBtns[i].click();
          return;
        }
      }

      var checkedBoxes = document.querySelectorAll('input[type="checkbox"]:checked');
      if (checkedBoxes.length > 0) {
        var batchDelete = document.querySelector('.layui-btn-danger[lay-event="batchDelete"], #btnBatchDelete, [data-action="batch-delete"]');
        if (batchDelete) {
          batchDelete.click();
          return;
        }
      }

      showToast('未找到可删除的选中项');
    });
  }

  window.addEventListener('message', function(e) {
    if (!e.data || e.data.type !== 'gesture') return;

    var gesture = e.data.gesture;
    var data = e.data.data || {};

    switch (gesture) {
      case 'swipe_up':
        triggerRefresh();
        break;
      case 'swipe_left':
        triggerDelete();
        break;
      case 'ok':
        showToast('已召唤川农小助手，请问有什么可以帮您？');
        navigateToChatWithAssistant();
        break;
      case 'fist':
        var cleared = clearActiveInput();
        if (cleared) {
          showToast('输入框已清空');
        }
        break;
      case 'swipe_down':
      case 'swipe_right':
        break;
      default:
        break;
    }
  });

  window.GesturePageHandler = {
    onRefresh: null,
    onDelete: null,
    onOkGesture: null,
    showToast: showToast,
    confirmDelete: confirmDelete
  };
})();
