(function () {
  var tool = document.querySelector('[data-lead-tool]');

  if (!tool) {
    return;
  }

  var form = tool.querySelector('form');
  var scoreInputs = tool.querySelectorAll('[data-score-input]');
  var scoreDisplay = tool.querySelector('[data-score-display]');
  var tierDisplay = tool.querySelector('[data-tier-display]');
  var summaryWrap = tool.querySelector('[data-summary]');
  var summaryOutput = tool.querySelector('[data-summary-output]');
  var copyButton = tool.querySelector('[data-copy-summary]');
  var downloadButton = tool.querySelector('[data-download-csv]');
  var emailLink = tool.querySelector('[data-email-draft]');
  var status = tool.querySelector('[data-status]');
  var copyFeedbackButton = tool.querySelector('[data-copy-feedback]');
  var emailFeedbackLink = tool.querySelector('[data-email-feedback]');
  var feedbackStatus = tool.querySelector('[data-feedback-status]');
  var latestSummary = '';
  var latestLead = null;

  var getTier = function (score) {
    if (score >= 120) {
      return {
        label: 'Launch-ready',
        detail: 'Strong signals for a pilot or full planning engagement. Focus next on implementation roadmap, KPIs, and operating budget.'
      };
    }

    if (score >= 82) {
      return {
        label: 'Pilot-ready',
        detail: 'Good foundation for a pilot. Strengthen funding, staffing, facilities, and partner commitments before scale-up.'
      };
    }

    if (score >= 42) {
      return {
        label: 'Concept-stage',
        detail: 'The concept has shape. The next step is a focused design sprint covering model choice, stakeholders, and budget assumptions.'
      };
    }

    return {
      label: 'Discovery-stage',
      detail: 'Start with needs assessment, stakeholder mapping, and a simple academy model comparison.'
    };
  };

  var getScore = function () {
    var score = 0;

    scoreInputs.forEach(function (input) {
      if (input.type === 'checkbox') {
        if (input.checked) {
          score += Number(input.dataset.score || 0);
        }
        return;
      }

      var option = input.options ? input.options[input.selectedIndex] : null;
      if (option) {
        score += Number(option.dataset.score || 0);
      }
    });

    return score;
  };

  var getField = function (name) {
    var input = form.elements[name];
    if (!input) {
      input = tool.querySelector('[name="' + name + '"]');
    }
    return input ? input.value.trim() : '';
  };

  var getPriorityOutcomes = function () {
    return Array.from(form.querySelectorAll('input[name="priorityOutcomes"]:checked')).map(function (input) {
      return input.value;
    });
  };

  var updateScore = function () {
    var score = getScore();
    var tier = getTier(score);

    scoreDisplay.textContent = String(score);
    tierDisplay.textContent = tier.label + ': ' + tier.detail;

    return {
      score: score,
      tier: tier
    };
  };

  var buildLead = function () {
    var readiness = updateScore();

    return {
      createdAt: new Date().toISOString(),
      name: getField('leadName'),
      email: getField('leadEmail'),
      organization: getField('organization'),
      region: getField('region'),
      academyModel: getField('academyModel'),
      launchTimeline: getField('launchTimeline'),
      beneficiaryTarget: getField('beneficiaryTarget'),
      priorityOutcomes: getPriorityOutcomes(),
      fundingStatus: getField('fundingStatus'),
      partnershipBase: getField('partnershipBase'),
      facilityStaffing: getField('facilityStaffing'),
      planningFocus: getField('planningFocus'),
      readinessScore: readiness.score,
      readinessTier: readiness.tier.label
    };
  };

  var formatSummary = function (lead) {
    return [
      'Impact Academy Lead Packet',
      'Created: ' + lead.createdAt,
      '',
      'Name: ' + lead.name,
      'Email: ' + lead.email,
      'Organization: ' + lead.organization,
      'Country/Region: ' + lead.region,
      '',
      'Academy Model: ' + lead.academyModel,
      'Launch Timeline: ' + lead.launchTimeline,
      'Beneficiary Target: ' + lead.beneficiaryTarget,
      'Priority Outcomes: ' + lead.priorityOutcomes.join(', '),
      '',
      'Funding Status: ' + lead.fundingStatus,
      'Partnership Base: ' + lead.partnershipBase,
      'Facilities and Staffing: ' + lead.facilityStaffing,
      '',
      'Readiness Score: ' + lead.readinessScore,
      'Readiness Tier: ' + lead.readinessTier,
      '',
      'Planning Focus:',
      lead.planningFocus || 'Not provided'
    ].join('\n');
  };

  var csvEscape = function (value) {
    return '"' + String(value || '').replace(/"/g, '""') + '"';
  };

  var downloadCsv = function (lead) {
    var headers = Object.keys(lead);
    var row = headers.map(function (key) {
      var value = Array.isArray(lead[key]) ? lead[key].join('; ') : lead[key];
      return csvEscape(value);
    });
    var csv = headers.map(csvEscape).join(',') + '\n' + row.join(',');
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var anchor = document.createElement('a');
    var stamp = new Date().toISOString().slice(0, 10);

    anchor.href = url;
    anchor.download = 'impact-academy-lead-' + stamp + '.csv';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  var buildFeedback = function () {
    var role = getField('testerRole') || 'Not provided';
    var rating = getField('testerRating') || 'Not provided';
    var notes = getField('testerNotes') || 'Not provided';

    return [
      'Impact Academy Prototype Feedback',
      'Created: ' + new Date().toISOString(),
      'Page: ' + window.location.href,
      '',
      'Role: ' + role,
      'Rating: ' + rating,
      '',
      'Notes:',
      notes
    ].join('\n');
  };

  var refreshLeadPacket = function () {
    latestLead = buildLead();
    latestSummary = formatSummary(latestLead);
    summaryOutput.textContent = latestSummary;
    summaryWrap.hidden = false;
    emailLink.href = 'mailto:chenge1302313@gmail.com?subject=' + encodeURIComponent('Impact Academy lead: ' + (latestLead.organization || latestLead.name)) + '&body=' + encodeURIComponent(latestSummary);
    return latestLead;
  };

  scoreInputs.forEach(function (input) {
    input.addEventListener('change', updateScore);
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    if (!form.reportValidity()) {
      return;
    }

    refreshLeadPacket();
    status.textContent = 'Lead packet created below.';
    summaryWrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  copyButton.addEventListener('click', function () {
    if (!latestSummary) {
      refreshLeadPacket();
    }

    navigator.clipboard.writeText(latestSummary).then(function () {
      status.textContent = 'Lead summary copied.';
    }).catch(function () {
      status.textContent = 'Copy failed. Select the summary text below and copy it manually.';
    });
  });

  downloadButton.addEventListener('click', function () {
    downloadCsv(latestLead || refreshLeadPacket());
    status.textContent = 'CSV downloaded.';
  });

  emailLink.addEventListener('click', function () {
    if (!latestSummary) {
      refreshLeadPacket();
    }
  });

  copyFeedbackButton.addEventListener('click', function () {
    var feedback = buildFeedback();

    navigator.clipboard.writeText(feedback).then(function () {
      feedbackStatus.textContent = 'Feedback copied.';
    }).catch(function () {
      feedbackStatus.textContent = 'Copy failed. Select the feedback text and copy it manually.';
    });
  });

  emailFeedbackLink.addEventListener('click', function () {
    var feedback = buildFeedback();

    emailFeedbackLink.href = 'mailto:chenge1302313@gmail.com?subject=' + encodeURIComponent('Impact Academy prototype feedback') + '&body=' + encodeURIComponent(feedback);
  });

  updateScore();
}());
