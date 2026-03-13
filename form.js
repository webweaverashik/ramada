$(function () {
  function after_form_submitted(data) {
    // First close any existing loading alert
    Swal.close();

    if (data.result == "success") {
      // Show immediate success toast
      const Toast = Swal.mixin({
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
      });

      Toast.fire({
        icon: "success",
        title: "Booking request sent successfully!",
      });

      // Then show detailed success alert
      Swal.fire({
        title: "Booking Request Sent!",
        html: `
          <div class="text-left">
            <p>Thank you for choosing Ramada. Your booking request has been received.</p>
            <p>We will contact you shortly to confirm your reservation.</p>
            <p>Booking Details:</p>
            <ul>
              <li>Date: ${$("#date-picker").val()}</li>
              <li>Room Type: ${$("#room-type").val()}</li>
              <li>Number of Rooms: ${$("#room-count").val()}</li>
            </ul>
          </div>
        `,
        icon: "success",
        confirmButtonText: "OK",
        confirmButtonColor: "#8B4513",
        allowOutsideClick: false,
        customClass: {
          popup: "swal2-popup-custom",
        },
      }).then((result) => {
        if (result.isConfirmed) {
          // Reset all form fields
          $("#contact_form")[0].reset();

          // Reset number inputs to their default values
          $(".de-number input").eq(0).val("1"); // Adults
          $(".de-number input").eq(1).val("0"); // Children
          $("#room-count").val("1"); // Rooms

          // Hide success/error messages
          $("#success_message").hide();
          $("#error_message").hide();

          // Show the form again
          $("form#contact_form").show();

          // Reset any error styling
          $(".error").hide();
          $("input, textarea").removeClass("error_input");
        }
      });
    } else {
      $("#error_message").append("<ul></ul>");

      jQuery.each(data.errors, function (key, val) {
        $("#error_message ul").append("<li>" + key + ":" + val + "</li>");
      });
      $("#success_message").hide();
      $("#error_message").show();

      // Show error alert
      Swal.fire({
        title: "Oops! Something went wrong",
        html: `
          <div class="text-left">
            <p>We encountered an error while processing your booking request.</p>
            <p>Please try again or contact us directly.</p>
            <p>Error details:</p>
            <ul>
              ${Object.entries(data.errors)
                .map(([key, val]) => `<li>${key}: ${val}</li>`)
                .join("")}
            </ul>
          </div>
        `,
        icon: "error",
        confirmButtonText: "Try Again",
        confirmButtonColor: "#8B4513",
        customClass: {
          popup: "swal2-popup-custom",
        },
      });

      //reverse the response on the button
      $('button[type="button"]', $form).each(function () {
        $btn = $(this);
        label = $btn.prop("orig_label");
        if (label) {
          $btn.prop("type", "submit");
          $btn.text(label);
          $btn.prop("orig_label", "");
        }
      });
    }
  }

  $("#contact_form").submit(function (e) {
    e.preventDefault();

    // Form validation
    const date = $("#date-picker").val();
    const name = $("#name").val();
    const email = $("#email").val();
    const phone = $("#phone").val();

    if (!date || !name || !email || !phone) {
      Swal.fire({
        title: "Required Fields Missing",
        html: "Please fill in all required fields before submitting.",
        icon: "warning",
        confirmButtonText: "OK",
        confirmButtonColor: "#8B4513",
      });
      return;
    }

    // Show loading alert
    Swal.fire({
      title: "Sending Booking Request",
      html: "Please wait while we process your request...",
      allowOutsideClick: false,
      allowEscapeKey: false,
      allowEnterKey: false,
      showConfirmButton: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    $form = $(this);
    //show some response on the button
    $('button[type="submit"]', $form).each(function () {
      $btn = $(this);
      $btn.prop("type", "button");
      $btn.prop("orig_label", $btn.text());
      $btn.text("Sending ...");
    });

    // Get form data
    const adults = $(".de-number input").eq(0).val();
    const children = $(".de-number input").eq(1).val();
    const rooms = $("#room-count").val();
    const roomType = $("#room-type").val();
    const message = $("#message").val();

    // Create email body with formatted booking details
    const emailBody = `
New Booking Request from Ramada Website

Booking Details:
---------------
Check-in Date: ${date}
Number of Rooms: ${rooms}
Room Type: ${roomType}
Number of Adults: ${adults}
Number of Children: ${children}

Guest Information:
----------------
Name: ${name}
Email: ${email}
Phone: ${phone}

Additional Message:
----------------
${message || "No additional message provided."}
`;

    // Format data according to API payload structure
    const formData = {
      mail: "ramada@gmail.com",
      text: "New Booking Request from Ramada Website",
      body: emailBody,
      subject: `New Booking Request - ${name}`,
    };

    // Send to API
    $.ajax({
      type: "POST",
      url: "https://common-server.azurewebsites.net/api/user/send-mail-to-ramada",
      data: JSON.stringify(formData),
      contentType: "application/json",
      success: after_form_submitted,
      error: function (xhr, status, error) {
        // First close loading alert
        Swal.close();

        $("#error_message").append("<ul></ul>");
        $("#error_message ul").append("<li>Error: " + error + "</li>");
        $("#success_message").hide();
        $("#error_message").show();

        // Show error alert
        Swal.fire({
          title: "Connection Error",
          html: `
            <div class="text-left">
              <p>We couldn't connect to our server.</p>
              <p>Please check your internet connection and try again.</p>
              <p>Error details:</p>
              <ul>
                <li>${error}</li>
              </ul>
            </div>
          `,
          icon: "error",
          confirmButtonText: "Try Again",
          confirmButtonColor: "#8B4513",
          customClass: {
            popup: "swal2-popup-custom",
          },
        });

        // Reset button
        $('button[type="button"]', $form).each(function () {
          $btn = $(this);
          label = $btn.prop("orig_label");
          if (label) {
            $btn.prop("type", "submit");
            $btn.text(label);
            $btn.prop("orig_label", "");
          }
        });
      },
      dataType: "json",
    });
  });
});
